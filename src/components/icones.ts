import type { Config } from '../config/tipos';

/**
 * Ícones da marca em traço fino. Cada um tem um contorno fechado (`forma`, usado para o
 * preloader "encher") e os traços de detalhe (`detalhe`). viewBox 0 0 40 40.
 * Também viram o ícone da aba do navegador (vite.config.ts).
 */
export const ICONES: Record<Config['marca']['icone'], { forma: string; detalhe: string }> = {
  casa: {
    forma: 'M7 19.5 20 8.5l13 11V31.5H7Z',
    detalhe: 'M17 31.5v-7h6v7M23.5 13.2V9.5h3v6.2',
  },
  folha: {
    forma: 'M20 4.5C29 10 32 21.5 20 35.5 8 21.5 11 10 20 4.5Z',
    detalhe: 'M20 9.5V35.5M20 17l-4.5-3.5M20 17l4.5-3.5M20 24l-5.5-4M20 24l5.5-4',
  },
  xicara: {
    forma: 'M9 16h18v8.5a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8Z',
    detalhe: 'M27 18.5h2.2a3.6 3.6 0 0 1 0 7.2H26.6M14 7.5c-1.5 2 1.5 3 0 5M19.5 7.5c-1.5 2 1.5 3 0 5',
  },
};
