import { createRoot } from 'react-dom/client';
import { App } from './App';
import { config } from './config/restaurante';
import type { Tema } from './config/tipos';
import { idioma, tx } from './lib/idioma';
// Fontes embutidas no projeto (pacotes @fontsource, servidos junto com o site).
import '@fontsource-variable/fraunces/full.css';
import '@fontsource/caveat/latin-500.css';
import '@fontsource/caveat/latin-700.css';
import './estilo.css';

const raiz = document.documentElement;

// Idioma: o HTML sai do build em português; aqui ele passa para o idioma escolhido.
raiz.lang = idioma === 'en' ? 'en' : 'pt-BR';
document.querySelector('meta[name="description"]')?.setAttribute('content', tx(config.descricao));

// Tema: o da configuração, ou o do link (?tema=papel) para mostrar as opções ao cliente.
const TEMAS: Tema[] = ['noite', 'papel', 'mata'];
const pedido = new URLSearchParams(location.search).get('tema') as Tema | null;
raiz.dataset.tema = pedido && TEMAS.includes(pedido) ? pedido : config.tema;
// Cores sob medida do cliente, por cima do tema.
for (const [k, v] of Object.entries(config.cores ?? {})) raiz.style.setProperty(k, v);

// antes do primeiro layout: os gatilhos medem a página já com as sobreposições entre camadas
raiz.classList.toggle('movimento', !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

createRoot(document.getElementById('root')!).render(<App />);
