/** Adaptador das seções animadas: tudo vem de src/config/restaurante.ts, já no idioma da página. */
import { config } from '../config/restaurante';
import { tx } from '../lib/idioma';
import { ui } from '../lib/textos';
import { cardapio } from './cardapio';

export const filme = {
  video: config.filme.video,
  poster: config.filme.poster,
  cenas: config.filme.cenas.map((c) => ({
    rotulo: tx(c.rotulo),
    titulo: c.titulo.map(tx),
    texto: tx(c.texto),
    foto: { src: c.foto.src, alt: tx(c.foto.alt) },
    video: c.video,
  })),
};

/** Telas do cardápio preso: as da configuração, ou uma por categoria. */
const TELAS = config.cardapio.telas?.length
  ? config.cardapio.telas.map((t) => ({ nome: tx(t.nome), categorias: t.categorias }))
  : cardapio.map((c) => ({ nome: c.nome, categorias: [c.chave] }));

export const telas = TELAS.map((t) => {
  const cats = t.categorias.map((n) => {
    const c = cardapio.find((x) => x.chave === n);
    if (!c) throw new Error(`Categoria "${n}" listada em cardapio.telas não existe em cardapio.categorias`);
    return c;
  });
  return { nome: t.nome, secao: cats[0].secao, foto: cats[0].foto, categorias: cats };
});

export const ambientes = config.casa.ambientes.map((a) => ({
  rotulo: tx(a.rotulo),
  nome: a.nome.map(tx),
  ficha: tx(a.ficha),
  frase: tx(a.frase),
  fotos: a.fotos.map((f) => ({ src: f.src, alt: tx(f.alt), legenda: tx(f.legenda) })),
}));

export const dia = {
  ...config.dia,
  titulo: config.dia.titulo.map(tx),
  texto: tx(config.dia.texto),
  momentos: config.dia.momentos.map((m) => ({ ...m, hora: tx(m.hora), nome: tx(m.nome), texto: tx(m.texto) })),
};

/** `h` é o valor ("19:30"); `rotulo` é como aparece (19h30 / 19:30). */
export const horariosReserva = config.reserva.horarios.map((x) => ({ h: x.h, rotulo: ui.hora(x.h), frase: tx(x.frase) }));
