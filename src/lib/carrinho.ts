import { useSyncExternalStore } from 'react';
import { LIMITES } from './limites';
import { cardapio } from '../data/cardapio';

/** Pratos que podem ir para o pedido (com preço), pelo id. */
export const pratos = new Map(
  cardapio.flatMap((c) => c.itens).flatMap((it) => (it.preco === null ? [] : [[it.id, { nome: it.nome, centavos: it.preco * 100 }] as const])),
);

/** Carrinho do pedido para retirada: id do prato -> quantidade. Os limites são os mesmos do servidor. */
let itens: Readonly<Record<string, number>> = {};
const ouvintes = new Set<() => void>();
const mudar = (novo: Record<string, number>) => {
  itens = novo;
  ouvintes.forEach((f) => f());
};

export const carrinho = {
  adicionar(id: string) {
    const q = itens[id] ?? 0;
    if (!pratos.has(id) || q >= LIMITES.qtdPorItemMax) return;
    if (q === 0 && Object.keys(itens).length >= LIMITES.itensMax) return;
    mudar({ ...itens, [id]: q + 1 });
  },
  tirar(id: string) {
    const q = itens[id] ?? 0;
    if (q <= 1) {
      const resto = { ...itens };
      delete resto[id];
      mudar(resto);
    } else mudar({ ...itens, [id]: q - 1 });
  },
  limpar() {
    mudar({});
  },
};

export function useCarrinho() {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => itens,
  );
}

/** Total em centavos, calculado aqui só para mostrar; quem vale é o do servidor. */
export const totalDe = (c: Record<string, number>) =>
  Object.entries(c).reduce((s, [id, q]) => s + (pratos.get(id)?.centavos ?? 0) * q, 0);

export const quantidadeDe = (c: Record<string, number>) => Object.values(c).reduce((s, q) => s + q, 0);
