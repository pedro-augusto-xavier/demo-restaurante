import { useLayoutEffect, useRef } from 'react';
import { config } from '../config/restaurante';
import { tx } from '../lib/idioma';
import { ui } from '../lib/textos';

// Variáveis de ambiente (arquivo .env.local ou painel da Vercel). Entram no site no build.
const whatsappPedro = (import.meta.env.VITE_WHATSAPP_PEDRO ?? '').replace(/\D/g, '');
const portfolio = (import.meta.env.VITE_PORTFOLIO_URL || 'https://pedro-xavier.vercel.app').replace(/\/$/, '');

if (import.meta.env.DEV && !whatsappPedro) {
  console.warn('[faixa] VITE_WHATSAPP_PEDRO não está definida: o botão "Quero um assim" não aparece.');
}

/**
 * Faixa fixa no topo, só no site de demonstração (config.demo.ativo).
 * Usa o visual do portfólio, não o do restaurante, de propósito: não faz parte do site do cliente.
 * A altura vai para a variável --faixa, que empurra o menu e a barra de rolagem para baixo.
 */
export function FaixaDemo() {
  const raiz = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const medir = () => document.documentElement.style.setProperty('--faixa', `${el.offsetHeight}px`);
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => {
      obs.disconnect();
      document.documentElement.style.removeProperty('--faixa');
    };
  }, []);

  const negocio = tx(config.demo.negocio);
  const quero = whatsappPedro
    ? `https://wa.me/${whatsappPedro}?text=${encodeURIComponent(ui.faixa.mensagem(config.marca.nome, negocio))}`
    : null;

  return (
    <aside ref={raiz} className="faixa" aria-label={ui.faixa.texto}>
      <p className="faixa__texto">{ui.faixa.texto}</p>
      <div className="faixa__acoes">
        {quero ? (
          <a className="faixa__quero" href={quero} target="_blank" rel="noopener noreferrer">
            {ui.faixa.quero(negocio)}
          </a>
        ) : null}
        <a className="faixa__voltar" href={portfolio + tx(config.demo.voltar)}>
          {ui.faixa.voltar}
        </a>
      </div>
    </aside>
  );
}
