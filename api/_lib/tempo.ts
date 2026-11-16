import { config } from '../../src/config/restaurante.js';

/** Datas e horas sempre no fuso do restaurante, nunca no do servidor nem no do celular. */
const FUSO = config.horario.fuso;
const SEMANA = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Agora no restaurante: data (AAAA-MM-DD), dia da semana (0 = domingo) e minutos desde 0h. */
export function agoraNoRestaurante(instante = new Date()) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: FUSO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(instante);
  const g = (t: string) => partes.find((p) => p.type === t)?.value ?? '';
  return {
    data: `${g('year')}-${g('month')}-${g('day')}`,
    semana: SEMANA.indexOf(g('weekday')),
    minutos: Number(g('hour')) * 60 + Number(g('minute')),
  };
}

const meioDia = (iso: string) => new Date(`${iso}T12:00:00Z`);

export const diaDaSemana = (iso: string) => meioDia(iso).getUTCDay();

export function somarDias(iso: string, n: number): string {
  const d = meioDia(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const diasEntre = (de: string, ate: string) => Math.round((meioDia(ate).getTime() - meioDia(de).getTime()) / 86_400_000);

/** Data AAAA-MM-DD que existe de verdade (2026-02-30 não passa). */
export const dataValida = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(meioDia(v).getTime()) && somarDias(v, 0) === v;

/** Diferença (minutos) entre o fuso do restaurante e UTC num instante. São Paulo: -180. */
function deslocamento(instante: Date): number {
  const nome = new Intl.DateTimeFormat('en-US', { timeZone: FUSO, timeZoneName: 'longOffset' })
    .formatToParts(instante)
    .find((p) => p.type === 'timeZoneName')?.value;
  const m = nome?.match(/GMT([+-])(\d{2}):(\d{2})/);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
}

/** Instante de uma data e hora locais do restaurante. */
export function instanteLocal(iso: string, minutos: number): Date {
  const [a, m, d] = iso.split('-').map(Number);
  const comoUtc = Date.UTC(a, m - 1, d, 0, minutos);
  return new Date(comoUtc - deslocamento(new Date(comoUtc)) * 60_000);
}

/**
 * Quando o pedido para retirada fica pronto: com a casa aberta (e tempo até fechar), agora + preparo;
 * senão, na próxima abertura + preparo.
 */
export function prontoEm(instante = new Date()): Date {
  const preparo = config.pedido.preparoMin;
  const agora = agoraNoRestaurante(instante);
  const hoje = config.horario.dias[agora.semana];
  if (hoje && agora.minutos >= hoje.abre * 60 && agora.minutos + preparo <= hoje.fecha * 60) {
    return new Date(instante.getTime() + preparo * 60_000);
  }
  for (let i = 0; i <= 7; i++) {
    const iso = somarDias(agora.data, i);
    const h = config.horario.dias[diaDaSemana(iso)];
    if (!h || (i === 0 && agora.minutos >= h.abre * 60)) continue;
    return instanteLocal(iso, h.abre * 60 + preparo);
  }
  throw new Error('config.horario.dias não tem nenhum dia aberto');
}
