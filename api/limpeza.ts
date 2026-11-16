import { timingSafeEqual } from 'node:crypto';
import { config } from '../src/config/restaurante.js';
import { banco } from './_lib/banco.js';
import { json, respostaDeErro } from './_lib/http.js';

/**
 * Limpeza diária dos dados de teste: apaga reservas e pedidos com mais de 1 h.
 * Por que 1 h e não 24 h: o agendamento roda uma vez por dia. Se apagasse só o que passou de 24 h,
 * uma linha criada logo depois de uma limpeza ficaria até a limpeza seguinte da seguinte (~48 h).
 * Apagando o que tem mais de 1 h, nada passa de ~24 h, mesmo sem nenhum envio no meio (a cada
 * envio já se apaga o que passou de 24 h; ver api/_lib/banco.ts).
 * Chamada pelo agendamento da Vercel (vercel.json > crons), que manda "Authorization: Bearer <CRON_SECRET>".
 * Só roda no site de demonstração (config.demo.ativo).
 */
const IDADE_MAXIMA = '1 hour';
function autorizado(req: Request): boolean {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || segredo.length < 32) {
    // sem a chave configurada, o agendamento recebe 401 todo dia; o log deixa isso visível
    console.error('limpeza: CRON_SECRET ausente ou curta (mínimo 32 caracteres)');
    return false;
  }
  const esperado = Buffer.from(`Bearer ${segredo}`);
  const recebido = Buffer.from(req.headers.get('authorization') ?? '');
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado);
}

export async function GET(req: Request): Promise<Response> {
  try {
    if (!autorizado(req)) return json(401, { erro: 'nao_autorizado' });
    if (!config.demo.ativo) return json(200, { pulado: 'nao_e_demonstracao' });
    const sql = banco();
    const [reservas, pedidos] = await sql.transaction([
      sql.query(
        `WITH apagadas AS (DELETE FROM restaurante.reservas WHERE criado_em < now() - $1::interval RETURNING 1)
         SELECT count(*)::int AS n FROM apagadas`,
        [IDADE_MAXIMA],
      ),
      sql.query(
        `WITH apagados AS (DELETE FROM restaurante.pedidos WHERE criado_em < now() - $1::interval RETURNING 1)
         SELECT count(*)::int AS n FROM apagados`,
        [IDADE_MAXIMA],
      ),
    ]);
    const resultado = { reservas_apagadas: reservas[0].n, pedidos_apagados: pedidos[0].n };
    console.log('limpeza', resultado);
    return json(200, resultado);
  } catch (e) {
    return respostaDeErro(e);
  }
}
