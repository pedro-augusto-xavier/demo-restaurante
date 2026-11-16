import { createHmac } from 'node:crypto';
import { LIMITES } from '../../src/lib/limites.js';

/** Erro que vira resposta HTTP com um código curto (o site traduz para a mensagem). */
export class ErroHttp extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    readonly campo?: string,
  ) {
    super(codigo);
  }
}

export function json(status: number, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

/**
 * O que vai para o log de um erro inesperado: só códigos, nunca dados de quem enviou.
 * Erro do banco: o código do Postgres e o nome da regra (o campo `detail` traz a linha inteira,
 * com nome, telefone e hash do IP, e fica de fora). Outros erros: nome e mensagem, que são do
 * próprio código (ex.: "IP_HASH_SECRET ausente").
 */
export function resumoDoErro(e: unknown): Record<string, string> {
  if (!(e instanceof Error)) return { tipo: typeof e };
  const pg = e as Error & { code?: unknown; constraint?: unknown; table?: unknown };
  if (typeof pg.code === 'string') {
    return {
      codigo: pg.code,
      ...(typeof pg.constraint === 'string' ? { regra: pg.constraint } : {}),
      ...(typeof pg.table === 'string' ? { tabela: pg.table } : {}),
    };
  }
  return { tipo: e.name, mensagem: e.message.slice(0, 200) };
}

/** Resposta de erro: os detalhes internos ficam só no log (sem dados pessoais), nunca vão para o navegador. */
export function respostaDeErro(e: unknown): Response {
  if (e instanceof ErroHttp) return json(e.status, { erro: e.codigo, ...(e.campo ? { campo: e.campo } : {}) });
  console.error('erro interno', resumoDoErro(e));
  return json(500, { erro: 'interno' });
}

/**
 * Lê o corpo JSON de um POST feito pelo próprio site.
 * - Origin, quando vem, tem de ser o mesmo endereço (outro site não consegue usar a API pelo navegador).
 * - Só application/json (um formulário HTML comum de outro site não consegue mandar isso).
 * - Corpo pequeno.
 */
export async function lerJson(req: Request): Promise<Record<string, unknown>> {
  const origem = req.headers.get('origin');
  if (origem) {
    let host = '';
    try {
      host = new URL(origem).host;
    } catch {
      // Origin malformado: cai na recusa abaixo
    }
    if (host !== req.headers.get('host')) throw new ErroHttp(403, 'origem');
  }
  if (!(req.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) {
    throw new ErroHttp(415, 'tipo');
  }
  if (Number(req.headers.get('content-length') ?? 0) > LIMITES.corpoMax) throw new ErroHttp(413, 'grande');
  const texto = await req.text();
  if (texto.length > LIMITES.corpoMax) throw new ErroHttp(413, 'grande');
  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new ErroHttp(400, 'json');
  }
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) throw new ErroHttp(400, 'json');
  return dados as Record<string, unknown>;
}

/**
 * Quem conta como "o mesmo IP" no limite. IPv4: o endereço. IPv6: o bloco /56, porque muitos
 * provedores entregam a cada cliente um /56 (256 blocos /64, cada um com bilhões de endereços):
 * contar por /64 deixaria uma só conexão de casa encher o teto do banco sozinha.
 * IPv4 escrito como IPv6 (::ffff:1.2.3.4) vira o IPv4.
 */
export function chaveDoIp(ip: string): string {
  const s = ip.trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/%.*$/, '');
  const v4 = s.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (v4) return v4[1];
  if (!s.includes(':')) return s || 'sem-ip';
  const [esq, dir = ''] = s.split('::');
  const a = esq ? esq.split(':') : [];
  const b = s.includes('::') && dir ? dir.split(':') : [];
  const grupos = s.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  const [g0, g1, g2, g3] = [...grupos, '0', '0', '0', '0'].slice(0, 4).map((g) => (g || '0').padStart(4, '0'));
  return `${g0}:${g1}:${g2}:${g3.slice(0, 2)}00::/56`;
}

/**
 * Hash do IP de quem chamou (HMAC-SHA256 com segredo). O IP puro nunca é gravado; sem o segredo,
 * o hash não dá para reverter testando os ~4 bilhões de IPs possíveis.
 * Na Vercel, x-real-ip e x-forwarded-for são preenchidos pela própria Vercel com o IP real
 * (conferir depois do deploy: com X-Real-IP trocando a cada envio, o 7º envio tem de dar 429).
 */
export function hashDoIp(req: Request): string {
  const segredo = process.env.IP_HASH_SECRET;
  if (!segredo || segredo.length < 32) throw new Error('IP_HASH_SECRET ausente ou curta (mínimo 32 caracteres)');
  // `||` (não `??`): cabeçalho vazio também passa para o próximo, em vez de juntar todos em "sem-ip"
  const ip =
    req.headers.get('x-real-ip')?.trim() || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'sem-ip';
  return createHmac('sha256', segredo).update(chaveDoIp(ip)).digest('hex');
}
