/**
 * Idioma da página, decidido uma vez, antes de qualquer componente: ?lang= no link,
 * depois a última escolha do visitante, depois o idioma do navegador.
 * Trocar de idioma recarrega a página (as animações presas à rolagem medem o texto na carga).
 */
import { config } from '../config/restaurante';
import type { Idioma, Texto } from '../config/tipos';

function escolher(): Idioma {
  const aceitos = config.idiomas;
  const ok = (v: unknown): v is Idioma => aceitos.includes(v as Idioma);
  const doLink = new URLSearchParams(location.search).get('lang');
  if (ok(doLink)) {
    try {
      localStorage.setItem('idioma', doLink);
    } catch {
      // armazenamento bloqueado: vale só para esta visita
    }
    return doLink;
  }
  let salvo: string | null = null;
  try {
    salvo = localStorage.getItem('idioma');
  } catch {
    // idem
  }
  if (ok(salvo)) return salvo;
  const doNavegador = navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en';
  return ok(doNavegador) ? doNavegador : aceitos[0];
}

export const idioma: Idioma = escolher();

/** O texto no idioma da página (sem tradução, fica o português). */
export function tx(v: Texto): string {
  if (typeof v === 'string') return v;
  return (idioma === 'en' && v.en) || v.pt;
}

/** O texto em português, usado como chave (ex.: nome da categoria em `cardapio.telas`). */
export function emPt(v: Texto): string {
  return typeof v === 'string' ? v : v.pt;
}

/** Link desta mesma página em outro idioma. */
export function linkDoIdioma(i: Idioma): string {
  const u = new URL(location.href);
  u.searchParams.set('lang', i);
  return u.pathname + u.search + u.hash;
}
