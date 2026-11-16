/**
 * Adaptador: os componentes leem daqui, e daqui tudo vem de src/config/restaurante.ts,
 * já no idioma da página. Não edite este arquivo para um cliente novo; edite a configuração.
 */
import { config } from '../config/restaurante';
import { emPt, tx } from '../lib/idioma';
import { ui } from '../lib/textos';

export const secoes = config.cardapio.partes.map((p) => ({ id: p.id, nome: tx(p.nome) }));

export const cardapio = config.cardapio.categorias.map((c) => ({
  /** Nome em português: é por ele que `cardapio.telas` encontra a categoria. */
  chave: emPt(c.nome),
  nome: tx(c.nome),
  secao: c.parte,
  foto: { src: c.foto.src, alt: tx(c.foto.alt) },
  itens: c.itens.map((it) => ({
    id: it.id,
    nome: tx(it.nome),
    descricao: it.descricao ? tx(it.descricao) : undefined,
    preco: it.preco,
  })),
}));

export function formatarPreco(preco: number | null): string {
  return preco === null ? ui.consulte : `R$ ${preco}`;
}

export const restaurante = {
  nome: config.marca.nome,
  endereco: config.local.endereco,
  whatsappExibicao: config.contato.whatsappExibicao,
  instagram: config.contato.instagram,
  avaliacao: config.contato.avaliacao,
};

export const whatsappLink = (mensagem = ui.whatsappPadrao(config.marca.nome)) =>
  `https://wa.me/${config.contato.whatsapp}?text=${encodeURIComponent(mensagem)}`;

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.local.busca)}`;

export const horarios = config.horario.dias;
export const fusoHorario = config.horario.fuso;
