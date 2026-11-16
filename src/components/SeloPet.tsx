import { ui } from '../lib/textos';

/** Selo "pet friendly" com cara de carimbo desenhado à mão: contorno tremido, patinha e texto em volta. */
export function SeloPet({ className = '' }: { className?: string }) {
  return (
    <svg className={`selo-pet ${className}`} viewBox="0 0 160 160" role="img" aria-label={ui.seloAria}>
      <defs>
        <path id="selo-volta" d="M80 80 m-54 0 a54 54 0 1 1 108 0 a54 54 0 1 1 -108 0" />
      </defs>
      {/* contorno externo, propositalmente irregular (traço de caneta) */}
      <path
        className="selo-pet__traco"
        d="M80 8 C112 7 151 30 152 79 C153 121 120 153 79 152 C38 151 8 121 9 80 C10 41 44 9 80 8 Z"
      />
      <path
        className="selo-pet__traco selo-pet__traco--fino"
        d="M80 33 C106 32 128 52 127 81 C126 107 105 127 80 127 C53 128 33 107 34 80 C34 54 55 34 80 33 Z"
      />
      <text className="selo-pet__texto">
        <textPath href="#selo-volta" startOffset="0">
          {ui.seloTexto}
        </textPath>
      </text>
      {/* patinha */}
      <g className="selo-pet__pata" transform="translate(80 84) rotate(-8)">
        <path d="M-15 8 C-16 -4 -6 -10 0 -10 C6 -10 16 -4 15 8 C14 16 6 17 0 14 C-6 17 -14 16 -15 8 Z" />
        <ellipse cx="-17" cy="-14" rx="5.2" ry="7" transform="rotate(-18 -17 -14)" />
        <ellipse cx="-6" cy="-24" rx="5.2" ry="7.4" transform="rotate(-6 -6 -24)" />
        <ellipse cx="7" cy="-24" rx="5.2" ry="7.4" transform="rotate(6 7 -24)" />
        <ellipse cx="18" cy="-13" rx="5.2" ry="7" transform="rotate(18 18 -13)" />
      </g>
    </svg>
  );
}
