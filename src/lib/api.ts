import { ui } from './textos';

export type Resposta<T> = { ok: true; dados: T } | { ok: false; status: number; erro: string; campo?: string };

/** POST em JSON para as funções em /api. Nunca lança: erro de rede vira { ok: false, erro: 'rede' }. */
export async function enviar<T>(caminho: string, corpo: unknown): Promise<Resposta<T>> {
  try {
    const r = await fetch(caminho, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    const dados = await r.json().catch(() => ({}));
    if (r.ok) return { ok: true, dados: dados as T };
    return { ok: false, status: r.status, erro: dados.erro ?? 'geral', campo: dados.campo };
  } catch {
    return { ok: false, status: 0, erro: 'rede' };
  }
}

/** Mensagem para o visitante a partir do código de erro (ou do campo inválido). */
export function mensagemDeErro(r: { erro: string; campo?: string }): string {
  const e = ui.erros as Record<string, string>;
  if (r.erro === 'dados' && r.campo && e[r.campo]) return e[r.campo];
  return e[r.erro] ?? ui.erros.geral;
}

/** "R$ 24" ou "R$ 24,50" a partir de centavos. */
export function emReais(centavos: number): string {
  return centavos % 100 === 0 ? `R$ ${centavos / 100}` : `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`;
}
