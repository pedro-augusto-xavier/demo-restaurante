// Busca e baixa fotos (Unsplash) e vídeos (Pixabay) pelas APIs oficiais.
// Licenças: Unsplash e Pixabay permitem uso comercial sem pagar e sem crédito obrigatório.
// As chaves ficam em .env.local (fora do git) e nunca são impressas.
//
//   node ferramentas/imagens.mjs foto  "<termo>" [landscape|portrait|squarish]  → candidatos (JSON)
//   node ferramentas/imagens.mjs video "<termo>"                                → candidatos (JSON)
//   node ferramentas/imagens.mjs baixar-foto  <id> <arquivo> [larguraMax]       → public/midia/<arquivo>
//   node ferramentas/imagens.mjs baixar-video <id> <arquivo>                    → public/midia/<arquivo>
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = existsSync(join(RAIZ, '.env.local')) ? readFileSync(join(RAIZ, '.env.local'), 'utf8') : '';
// só a própria linha ([ \t]*, não \s*): uma chave vazia não pode pegar o texto da linha de baixo
const chave = (nome) => env.match(new RegExp(`^[ \\t]*${nome}[ \\t]*=[ \\t]*([^\\s#]+)`, 'm'))?.[1];
const UNSPLASH = chave('UNSPLASH_ACCESS_KEY');
const PIXABAY = chave('PIXABAY_API_KEY');

const json = async (url, headers = {}) => {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`a API respondeu ${r.status}`);
  return r.json();
};
const unsplash = (caminho) => {
  if (!UNSPLASH) throw new Error('Falta UNSPLASH_ACCESS_KEY em .env.local');
  return json(`https://api.unsplash.com${caminho}`, { Authorization: `Client-ID ${UNSPLASH}`, 'Accept-Version': 'v1' });
};
const registrar = (arquivo, origem) => {
  const p = join(RAIZ, 'public', 'midia', 'origem.json');
  const reg = existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
  reg[arquivo] = origem;
  writeFileSync(p, JSON.stringify(reg, null, 1));
};
const salvar = async (url, arquivo) => {
  const destino = join(RAIZ, 'public', 'midia', arquivo);
  mkdirSync(dirname(destino), { recursive: true });
  const r = await fetch(url);
  if (!r.ok) throw new Error(`download ${r.status}`);
  writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
};

const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'foto') {
  const q = new URLSearchParams({ query: a, per_page: '30', content_filter: 'high', ...(b ? { orientation: b } : {}) });
  const j = await unsplash(`/search/photos?${q}`);
  // fora as fotos Unsplash+ (pagas)
  const livres = j.results.filter((p) => !p.premium && !p.plus);
  console.log(JSON.stringify(livres.map((p) => ({ id: p.id, w: p.width, h: p.height, likes: p.likes, autor: p.user?.name, alt: p.alt_description, mini: p.urls.raw, dl: p.links.download_location, pagina: p.links.html, perfil: p.user?.links?.html }))));
} else if (cmd === 'video') {
  if (!PIXABAY) throw new Error('Falta PIXABAY_API_KEY em .env.local');
  const q = new URLSearchParams({ key: PIXABAY, q: a, per_page: '30', safesearch: 'true' });
  const j = await json(`https://pixabay.com/api/videos/?${q}`);
  console.log(JSON.stringify(j.hits.map((v) => ({ id: v.id, dur: v.duration, w: v.videos.large?.width || v.videos.medium?.width, autor: v.user, mini: v.videos.tiny?.thumbnail || v.videos.small?.thumbnail, tags: v.tags }))));
} else if (cmd === 'baixar-foto') {
  const p = await unsplash(`/photos/${a}`);
  if (p.premium || p.plus) throw new Error('foto Unsplash+ (paga): escolha outra');
  // a API pede que o download seja avisado por este endereço
  await unsplash(new URL(p.links.download_location).pathname + new URL(p.links.download_location).search);
  await salvar(`${p.urls.raw}&w=${Number(c || 2400)}&q=80&fm=jpg`, b);
  registrar(b, { fonte: 'Unsplash', autor: p.user?.name, perfil: `${p.user?.links?.html}?utm_source=modelo_restaurante&utm_medium=referral`, pagina: p.links.html });
  console.log('ok', b);
} else if (cmd === 'baixar-video') {
  if (!PIXABAY) throw new Error('Falta PIXABAY_API_KEY em .env.local');
  const j = await json(`https://pixabay.com/api/videos/?${new URLSearchParams({ key: PIXABAY, id: a })}`);
  const v = j.hits[0];
  const f = v.videos.large?.url ? v.videos.large : v.videos.medium;
  await salvar(f.url, b);
  registrar(b, { fonte: 'Pixabay', autor: v.user, pagina: v.pageURL });
  console.log('ok', b, `${f.width}x${f.height}`, `${v.duration}s`);
} else {
  console.log('uso: foto "<termo>" [orientação] | video "<termo>" | baixar-foto <id> <arquivo> [largura] | baixar-video <id> <arquivo>');
}
