import { randomInt } from 'node:crypto';
import { ErroHttp } from './http.js';
import { LIMITES } from '../../src/lib/limites.js';

const invalido = (campo: string) => new ErroHttp(400, 'dados', campo);

/** Letras (com acento), espaço, apóstrofo, ponto e hífen. */
const NOME = /^\p{L}[\p{L}\p{M}' .-]*$/u;

/**
 * Tamanho em caracteres de verdade (pontos de código), como o char_length do Postgres conta.
 * O .length do JavaScript conta "𝒜" como 2; o banco conta 1.
 */
export const tamanho = (s: string) => [...s].length;

/** Texto livre: sem caracteres de controle, espaços juntados, tamanho limitado. */
export function lerTexto(v: unknown, campo: string, min: number, max: number): string {
  if (typeof v !== 'string' || v.length > max * 4) throw invalido(campo);
  // eslint-disable-next-line no-control-regex
  const s = v.normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  const n = tamanho(s);
  if (n < min || n > max) throw invalido(campo);
  return s;
}

export function lerNome(v: unknown): string {
  const s = lerTexto(v, 'nome', 2, LIMITES.nomeMax);
  if (!NOME.test(s)) throw invalido('nome');
  return s;
}

/** Telefone: aceita (21) 99999-0000, +55 21 ..., guarda só os dígitos (8 a 15). */
export function lerTelefone(v: unknown): string {
  if (typeof v !== 'string' || v.length > 25 || !/^[0-9+()\s.-]+$/.test(v)) throw invalido('telefone');
  const digitos = v.replace(/\D/g, '');
  if (digitos.length < 8 || digitos.length > 15) throw invalido('telefone');
  return digitos;
}

export function lerObservacao(v: unknown): string | null {
  if (v === undefined || v === null || v === '') return null;
  const s = lerTexto(v, 'observacao', 0, LIMITES.observacaoMax);
  return s || null;
}

export function lerIdioma(v: unknown): 'pt' | 'en' {
  return v === 'en' ? 'en' : 'pt';
}

/** Campo escondido ("site"): gente não vê e não preenche; robô costuma preencher tudo. */
export function eRobo(dados: Record<string, unknown>): boolean {
  const v = dados.site;
  return v !== undefined && v !== null && v !== '';
}

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O e 1/I, que se confundem

/** Código curto para o cliente: R-7K3QX (reserva), P-... (pedido). */
export function gerarCodigo(prefixo: 'R' | 'P'): string {
  let s = '';
  for (let i = 0; i < 5; i++) s += ALFABETO[randomInt(ALFABETO.length)];
  return `${prefixo}-${s}`;
}
