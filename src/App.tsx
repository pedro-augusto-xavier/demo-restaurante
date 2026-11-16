import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Filme, Nav, Preloader } from './components/Abertura';
import { BarraDeRolagem, Reservar, Rodape, Visite } from './components/Fim';
import { FaixaDemo } from './components/FaixaDemo';
import { Cardapio, Casa, Dia } from './components/Meio';
import { Pedido } from './components/Pedido';
import { config } from './config/restaurante';
import { ScrollTrigger, useAncoras, useReducedMotion, useScrollSuave } from './lib/movimento';
import { ui } from './lib/textos';

export function App() {
  const reduzido = useReducedMotion();
  const [pronto, setPronto] = useState(reduzido);
  const terminar = useCallback(() => setPronto(true), []);
  useScrollSuave(!reduzido);
  useAncoras();
  useEffect(() => {
    document.documentElement.classList.toggle('movimento', !reduzido);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, [reduzido]);

  // Seções na ordem, só as ligadas. `presa` = fica parada na tela (pin) enquanto a próxima sobe por cima.
  const s = config.secoes;
  const lista: { id: string; presa: boolean; el: ReactNode }[] = [
    { id: 'cardapio', presa: true, el: <Cardapio reduzido={reduzido} /> },
    ...(s.casa ? [{ id: 'casa', presa: false, el: <Casa reduzido={reduzido} /> }] : []),
    ...(s.dia ? [{ id: 'dia', presa: true, el: <Dia reduzido={reduzido} /> }] : []),
    ...(s.visite ? [{ id: 'visite', presa: false, el: <Visite reduzido={reduzido} /> }] : []),
    ...(s.reserva ? [{ id: 'reservar', presa: false, el: <Reservar reduzido={reduzido} /> }] : []),
    { id: 'rodape', presa: false, el: <Rodape reduzido={reduzido} /> },
  ];

  return (
    <>
      <a className="pular" href="#cardapio">
        {ui.pular}
      </a>
      {config.demo.ativo ? <FaixaDemo /> : null}
      {!reduzido && !pronto ? <Preloader onFim={terminar} /> : null}
      <Nav />
      <main>
        <Filme iniciar={pronto} reduzido={reduzido} />
        {/* Cada camada sobe por cima da anterior com a borda curva: depois de uma seção presa ela começa
            uma tela antes (a anterior fica parada esperando); depois das outras, logo em seguida. */}
        {lista.map((sec, i) => {
          const anteriorPresa = i === 0 ? true : lista[i - 1].presa;
          return (
            <div key={sec.id} className={`camada ${anteriorPresa ? 'camada--100' : 'camada--30'}`} style={{ zIndex: i + 2 }}>
              {sec.el}
            </div>
          );
        })}
      </main>
      <BarraDeRolagem />
      {config.secoes.pedido ? <Pedido /> : null}
    </>
  );
}
