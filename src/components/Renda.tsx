import { useId } from 'react';

interface Props {
  /**
   * 'borda': a beira da toalha rendada pendurada sobre a seção de baixo (bicos com ilhoses).
   * 'faixa': uma tira de renda usada como divisória dentro de uma seção.
   */
  tipo?: 'borda' | 'faixa';
  /** Cor da renda (a da toalha / seção de cima). */
  cor: string;
  /** Cor dos furos (o fundo que aparece através da renda). */
  furo: string;
  className?: string;
}

/** Renda (toalha rendada) desenhada em SVG: repete um motivo de 28px na largura toda. */
export function Renda({ tipo = 'borda', cor, furo, className = '' }: Props) {
  const id = useId().replace(/:/g, '');
  const altura = tipo === 'borda' ? 22 : 18;
  return (
    <svg
      className={`renda renda--${tipo} ${className}`}
      width="100%"
      height={altura}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id={`r${id}`} width="28" height={altura} patternUnits="userSpaceOnUse">
          {tipo === 'borda' ? (
            <>
              {/* faixa de cima + bico pendurado */}
              <path d="M0 0 H28 V6 C28 16 22 21 14 21 C6 21 0 16 0 6 Z" style={{ fill: cor }} />
              {/* ilhós no meio do bico e dois furinhos */}
              <circle cx="14" cy="11" r="3.4" style={{ fill: furo }} />
              <circle cx="14" cy="11" r="1.2" style={{ fill: cor }} />
              <circle cx="6.5" cy="7" r="1.2" style={{ fill: furo }} />
              <circle cx="21.5" cy="7" r="1.2" style={{ fill: furo }} />
              <circle cx="0" cy="3" r="1.4" style={{ fill: furo }} />
              <circle cx="28" cy="3" r="1.4" style={{ fill: furo }} />
            </>
          ) : (
            <>
              {/* tira: bicos para cima e para baixo, com uma flor de ilhoses */}
              <path d="M0 9 C4 1 10 1 14 9 C18 1 24 1 28 9 C24 17 18 17 14 9 C10 17 4 17 0 9 Z" style={{ fill: cor }} />
              <circle cx="7" cy="9" r="2.1" style={{ fill: furo }} />
              <circle cx="21" cy="9" r="2.1" style={{ fill: furo }} />
              <circle cx="14" cy="9" r="1.1" style={{ fill: furo }} />
            </>
          )}
        </pattern>
      </defs>
      <rect width="100%" height={altura} fill={`url(#r${id})`} />
    </svg>
  );
}
