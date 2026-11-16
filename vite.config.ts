import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { ICONES } from './src/components/icones';
import { config } from './src/config/restaurante';

const emPt = (v: string | { pt: string }) => (typeof v === 'string' ? v : v.pt);

// No site de demonstração, pede para os buscadores não indexarem (os dados são fictícios).
const robots = config.demo.ativo ? '<meta name="robots" content="noindex, nofollow" />' : '';

// Ícone da aba: o ícone da marca (config.marca.icone) em creme sobre o fundo escuro da abertura.
const icone = ICONES[config.marca.icone];
const favicon =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#1d1611"/>` +
      `<g fill="none" stroke="#f5eee1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="${icone.forma}"/><path d="${icone.detalhe}"/></g></svg>`,
  );

// Política de conteúdo (CSP) do site publicado: só scripts, estilos, fotos, vídeos e chamadas do próprio
// site (mais o ícone da aba, que é data:). Vai só no build: o servidor de desenvolvimento do Vite usa
// scripts embutidos e quebraria com ela. Os links externos (WhatsApp, mapa, Instagram) são navegação
// e não passam pela CSP.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'politica-de-conteudo',
      apply: 'build',
      transformIndexHtml: (html) =>
        html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`),
    },
    // título, descrição e ícone da página (o que aparece no Google e no link do WhatsApp) vêm da configuração
    {
      name: 'dados-do-restaurante',
      transformIndexHtml: (html) =>
        html
          .replaceAll('%NOME%', config.marca.nome)
          .replaceAll('%DESCRICAO%', emPt(config.descricao))
          .replace('%ROBOTS%', robots)
          .replace('%FAVICON%', favicon),
    },
  ],
  server: { port: 5185 },
  preview: { port: 5186 },
});
