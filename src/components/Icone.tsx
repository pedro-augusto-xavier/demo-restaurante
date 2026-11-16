import type { Config } from '../config/tipos';
import { ICONES } from './icones';

export { ICONES };

export function Icone({ nome, className = '' }: { nome: Config['marca']['icone']; className?: string }) {
  const i = ICONES[nome];
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path d={i.forma} />
      <path d={i.detalhe} />
    </svg>
  );
}
