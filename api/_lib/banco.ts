import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { config } from '../../src/config/restaurante.js';
import { LIMITES } from '../../src/lib/limites.js';

let cliente: NeonQueryFunction<false, false> | null = null;

/** Conexão por HTTP (própria para funções serverless). Papel do banco: só SELECT, INSERT e DELETE. */
export function banco() {
  if (!cliente) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL ausente');
    cliente = neon(url);
  }
  return cliente;
}

/**
 * Contagens usadas pelos limites. $1 = hash do IP. O teto do banco conta só as últimas 24 h:
 * num cliente de verdade (sem limpeza), o histórico não pode travar o site.
 */
const CONTAGEM = `
  SELECT
    (SELECT count(*) FROM restaurante.reservas WHERE criado_em > now() - interval '24 hours')
      + (SELECT count(*) FROM restaurante.pedidos WHERE criado_em > now() - interval '24 hours') AS total,
    (SELECT count(*) FROM restaurante.reservas WHERE ip_hash = $1 AND criado_em > now() - interval '10 minutes')
      + (SELECT count(*) FROM restaurante.pedidos WHERE ip_hash = $1 AND criado_em > now() - interval '10 minutes') AS ip_10min,
    (SELECT count(*) FROM restaurante.reservas WHERE ip_hash = $1 AND criado_em > now() - interval '24 hours')
      + (SELECT count(*) FROM restaurante.pedidos WHERE ip_hash = $1 AND criado_em > now() - interval '24 hours') AS ip_dia`;

/** Tranca das gravações deste site (config.banco.tranca): todas passam por ela, uma de cada vez. */
const TRANCA = config.banco.tranca;
if (!Number.isSafeInteger(TRANCA) || TRANCA <= 0) {
  throw new Error('config.banco.tranca tem de ser um inteiro positivo');
}

/**
 * Só no site de demonstração: a cada gravação, apaga antes o que tem mais de 24 h. Sozinho isso não
 * garante as 24 h (sem envios, nada roda); quem fecha a conta é a limpeza diária, que apaga tudo com
 * mais de 1 h (api/limpeza.ts).
 */
export const APAGAR_VELHOS = [
  `DELETE FROM restaurante.reservas WHERE criado_em < now() - interval '24 hours'`,
  `DELETE FROM restaurante.pedidos WHERE criado_em < now() - interval '24 hours'`,
];

export type Gravacao = { ok: true; codigo: string } | { ok: false; motivo: 'ip' | 'cheio' };

/**
 * Grava uma linha só se os limites deixarem, numa transação com tranca:
 * duas chamadas ao mesmo tempo não conseguem passar juntas do teto.
 *
 * `insercao` é um INSERT ... SELECT ... FROM c WHERE (limites) RETURNING codigo, onde `c` é a contagem
 * e os parâmetros $1 (hash do IP) e $2, $3, $4 (tetos) já vêm preenchidos por esta função.
 */
export async function gravarComLimites(
  ipHash: string,
  insercao: string,
  outros: unknown[],
  gerarCodigo: () => string,
): Promise<Gravacao> {
  const sql = banco();
  const tetos = [LIMITES.totalNoBanco, LIMITES.porIp10Min, LIMITES.porIpDia];
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const codigo = gerarCodigo();
    try {
      const resultados = await sql.transaction([
        sql.query('SELECT pg_advisory_xact_lock($1::bigint)', [TRANCA]),
        ...(config.demo.ativo ? APAGAR_VELHOS.map((q) => sql.query(q)) : []),
        sql.query(`WITH c AS (${CONTAGEM}) ${insercao}`, [ipHash, ...tetos, codigo, ...outros]),
        sql.query(CONTAGEM, [ipHash]),
      ]);
      const [gravadas, contagem] = resultados.slice(-2);
      if (gravadas.length) return { ok: true, codigo };
      const c = contagem[0] as { total: string };
      return { ok: false, motivo: Number(c.total) >= LIMITES.totalNoBanco ? 'cheio' : 'ip' };
    } catch (e) {
      // código repetido (raro): tenta de novo com outro
      if ((e as { code?: string }).code === '23505') continue;
      throw e;
    }
  }
  throw new Error('não consegui gerar um código livre');
}

/** Condição dos limites, para o WHERE da inserção (c = contagem; $2..$4 = tetos). */
export const DENTRO_DOS_LIMITES = 'c.total < $2::int AND c.ip_10min < $3::int AND c.ip_dia < $4::int';
