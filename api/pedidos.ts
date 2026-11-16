import { config } from '../src/config/restaurante.js';
import { DENTRO_DOS_LIMITES, gravarComLimites } from './_lib/banco.js';
import { ErroHttp, hashDoIp, json, lerJson, respostaDeErro } from './_lib/http.js';
import { LIMITES } from '../src/lib/limites.js';
import { prontoEm } from './_lib/tempo.js';
import { eRobo, gerarCodigo, lerIdioma, lerNome, lerObservacao, lerTelefone } from './_lib/validacao.js';

/** Pratos que podem entrar num pedido (com preço; "Consulte" fica de fora), pelo id. */
const PRATOS = new Map(
  config.cardapio.categorias
    .flatMap((c) => c.itens)
    .filter((it): it is typeof it & { preco: number } => it.preco !== null)
    .map((it) => [it.id, { nome: typeof it.nome === 'string' ? it.nome : it.nome.pt, centavos: Math.round(it.preco * 100) }]),
);

const INSERCAO = `
  INSERT INTO restaurante.pedidos (ip_hash, codigo, nome, telefone, observacao, itens, total_centavos, pronto_em, idioma)
  SELECT $1, $5, $6, $7, $8, $9::jsonb, $10::int, $11::timestamptz, $12 FROM c
  WHERE ${DENTRO_DOS_LIMITES}
  RETURNING codigo`;

/**
 * Itens: [{ id, qtd }]. O preço sai SEMPRE da configuração; qualquer preço mandado pelo navegador
 * é ignorado (nem é lido).
 */
function lerItens(v: unknown) {
  if (!Array.isArray(v) || v.length === 0) throw new ErroHttp(400, 'vazio', 'itens');
  if (v.length > LIMITES.itensMax) throw new ErroHttp(400, 'dados', 'itens');
  const vistos = new Set<string>();
  return v.map((x) => {
    if (!x || typeof x !== 'object') throw new ErroHttp(400, 'dados', 'itens');
    const { id, qtd } = x as { id?: unknown; qtd?: unknown };
    const prato = typeof id === 'string' ? PRATOS.get(id) : undefined;
    if (!prato || vistos.has(id as string)) throw new ErroHttp(400, 'dados', 'itens');
    vistos.add(id as string);
    if (typeof qtd !== 'number' || !Number.isInteger(qtd) || qtd < 1 || qtd > LIMITES.qtdPorItemMax) {
      throw new ErroHttp(400, 'dados', 'qtd');
    }
    return { id: id as string, nome: prato.nome, qtd, preco_centavos: prato.centavos };
  });
}

export async function POST(req: Request): Promise<Response> {
  try {
    if (!config.secoes.pedido) return json(404, { erro: 'sem_pedido' });
    const d = await lerJson(req);
    if (eRobo(d)) return json(201, { codigo: gerarCodigo('P') });

    const nome = lerNome(d.nome);
    const telefone = lerTelefone(d.telefone);
    const observacao = lerObservacao(d.observacao);
    const itens = lerItens(d.itens);
    const total = itens.reduce((soma, it) => soma + it.qtd * it.preco_centavos, 0);
    // mesmo teto do banco (CHECK total_centavos): aqui vira uma mensagem clara em vez de erro interno
    if (total > LIMITES.totalPedidoMaxCentavos) throw new ErroHttp(400, 'total_alto', 'itens');
    const pronto = prontoEm();
    const idioma = lerIdioma(d.idioma);

    const r = await gravarComLimites(
      hashDoIp(req),
      INSERCAO,
      [nome, telefone, observacao, JSON.stringify(itens), total, pronto.toISOString(), idioma],
      () => gerarCodigo('P'),
    );
    if (!r.ok) return json(r.motivo === 'cheio' ? 503 : 429, { erro: r.motivo === 'cheio' ? 'demo_cheia' : 'limite' });
    return json(201, {
      codigo: r.codigo,
      itens: itens.map(({ id, qtd, preco_centavos }) => ({ id, qtd, preco_centavos })),
      total_centavos: total,
      pronto_em: pronto.toISOString(),
    });
  } catch (e) {
    return respostaDeErro(e);
  }
}
