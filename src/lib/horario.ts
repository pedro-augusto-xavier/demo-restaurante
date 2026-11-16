import { useEffect, useState } from 'react';
import { fusoHorario, horarios } from '../data/cardapio';
import { ui } from './textos';

export interface Status {
  aberto: boolean;
  /** Frase curta: "Aberto agora" / "Fechado agora". */
  titulo: string;
  /** Complemento: "fecha às 18h" / "abre quarta às 11h". */
  detalhe: string;
}

/** Dia da semana e minutos desde 0h no fuso do restaurante, seja qual for o fuso do visitante. */
function agoraNoRestaurante(data: Date) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: fusoHorario,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(data);
  const get = (t: string) => partes.find((p) => p.type === t)?.value ?? '';
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { dia, minutos: Number(get('hour')) * 60 + Number(get('minute')) };
}

function duracao(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

export function calcularStatus(data = new Date()): Status {
  const { dia, minutos } = agoraNoRestaurante(data);
  const hoje = horarios[dia];
  if (hoje && minutos >= hoje.abre * 60 && minutos < hoje.fecha * 60) {
    const faltam = hoje.fecha * 60 - minutos;
    return {
      aberto: true,
      titulo: ui.abertoAgora,
      detalhe: faltam <= 60 ? ui.fechaEm(duracao(faltam)) : ui.ateAs(hoje.fecha),
    };
  }
  if (hoje && minutos < hoje.abre * 60) {
    return { aberto: false, titulo: ui.fechadoAgora, detalhe: ui.abreHoje(hoje.abre) };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const h = horarios[d];
    if (h) {
      const quando = i === 1 ? ui.amanha : ui.dias[d];
      return { aberto: false, titulo: ui.fechadoAgora, detalhe: ui.abreEm(quando, h.abre) };
    }
  }
  return { aberto: false, titulo: ui.fechado, detalhe: '' };
}

/** Status atualizado a cada 30 s. */
export function useStatus(): Status {
  const [status, setStatus] = useState(() => calcularStatus());
  useEffect(() => {
    const id = window.setInterval(() => setStatus(calcularStatus()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}
