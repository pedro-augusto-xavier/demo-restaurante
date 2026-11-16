import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { config } from '../config/restaurante';
import { restaurante, whatsappLink } from '../data/cardapio';
import { Icone, ICONES } from './Icone';
import { filme } from '../data/pagina';
import { useStatus } from '../lib/horario';
import { idioma, linkDoIdioma, tx } from '../lib/idioma';
import { gsap, travarScroll } from '../lib/movimento';
import { ui } from '../lib/textos';

/* ============================== Preloader ============================== */

/** O ícone da marca enchendo de cor enquanto o contador sobe (rótulo e números na configuração). */
export function Preloader({ onFim }: { onFim: () => void }) {
  const raiz = useRef<HTMLDivElement>(null);
  const { de, ate, unidade } = config.preloader;
  const rotulo = tx(config.preloader.rotulo);
  const [valor, setValor] = useState(de);
  const [fora, setFora] = useState(false);
  const icone = ICONES[config.marca.icone];
  useLayoutEffect(() => {
    travarScroll(true);
    const ctx = gsap.context(() => {
      const t = { v: de };
      gsap
        .timeline({
          onComplete: () => {
            setFora(true);
            onFim();
          },
        })
        .fromTo('.pre__enche', { attr: { y: 40 } }, { attr: { y: 2 }, duration: 2.4, ease: 'power1.inOut' }, 0.2)
        .to(t, { v: ate, duration: 2.4, ease: 'power1.inOut', onUpdate: () => setValor(Math.round(t.v)) }, 0.2)
        .to(raiz.current, { opacity: 0, duration: 0.5, ease: 'power2.out' }, '+=0.3');
    }, raiz);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (fora) return null;
  return (
    <div ref={raiz} className="pre" aria-hidden="true">
      <svg className="pre__icone" viewBox="0 0 40 40" width="92" height="92">
        <defs>
          <clipPath id="pre-forma">
            <path d={icone.forma} />
          </clipPath>
        </defs>
        <rect className="pre__enche" x="0" y="40" width="40" height="40" clipPath="url(#pre-forma)" />
        <path className="pre__traco" d={icone.forma} />
        <path className="pre__traco" d={icone.detalhe} />
      </svg>
      <p className="pre__temp">
        {valor} {unidade}
      </p>
      <p className="rotulo">{rotulo}</p>
    </div>
  );
}

/* ============================== Navegação em pílula ============================== */

/** Itens do menu: só as seções ligadas na configuração. */
const ITENS = (
  [
    [ui.menu.cardapio, '#cardapio', true],
    [ui.menu.casa, '#casa', config.secoes.casa],
    [ui.menu.dia, '#dia', config.secoes.dia],
    [ui.menu.visite, '#visite', config.secoes.visite],
    [ui.menu.reservar, '#reservar', config.secoes.reserva],
    [ui.pedido.menu, '#pedido', config.secoes.pedido],
    [ui.menu.contato, '#contato', !config.secoes.visite],
  ] as const
).filter(([, , liga]) => liga);

/**
 * Caixa flutuante no topo: marca, "Aberto agora" e o botão do menu.
 * No topo da página fica mais baixa (dentro do hero); some ao rolar para baixo e volta ao rolar para cima.
 * O menu abre para baixo dentro da própria caixa.
 */
export function Nav() {
  const status = useStatus();
  const [aberto, setAberto] = useState(false);
  const [estado, setEstado] = useState<'topo' | 'some' | 'volta'>('topo');
  useEffect(() => {
    let ultimo = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (y < 24) setEstado('topo');
      else if (y > ultimo + 6) {
        setEstado('some');
        setAberto(false);
      } else if (y < ultimo - 6) setEstado('volta');
      ultimo = y;
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [aberto]);
  const cta = config.secoes.reserva ? [ui.ctaReservar, '#reservar'] : [ui.ctaWhatsapp, whatsappLink()];
  return (
    <header className="nav" data-estado={aberto ? 'volta' : estado} data-aberto={aberto || undefined}>
      <div className="nav__pilula">
        <div className="nav__barra">
          <a className="nav__marca" href="#inicio" aria-label={ui.inicio(config.marca.nome)}>
            <Icone nome={config.marca.icone} />
          </a>
          <span className={`nav__status rotulo ${status.aberto ? 'is-aberto' : ''}`}>
            <i aria-hidden="true" />
            {status.titulo} · {status.detalhe}
          </span>
          <button
            type="button"
            className="nav__hamburguer"
            aria-expanded={aberto}
            aria-controls="menu"
            aria-label={aberto ? ui.fecharMenu : ui.abrirMenu}
            onClick={() => setAberto((a) => !a)}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
        <nav id="menu" className="menu" aria-label={ui.secoes} inert={!aberto}>
          <div className="menu__dentro">
            <ol className="menu__lista">
              {ITENS.map(([nome, href], i) => (
                <li key={href} style={{ ['--i' as string]: i }}>
                  <a href={href} onClick={() => setAberto(false)}>
                    <span className="rotulo">{String(i + 1).padStart(2, '0')}</span>
                    {nome}
                  </a>
                </li>
              ))}
            </ol>
            <div className="menu__pe">
              <p className="rotulo">
                {restaurante.endereco[0]}
                <br />
                {restaurante.endereco[1]}
              </p>
              <a className="sublinha" href={cta[1]} onClick={() => setAberto(false)}>
                {cta[0]}
              </a>
              {config.idiomas.length > 1 ? (
                <p className="menu__idiomas rotulo" role="group" aria-label={ui.idioma}>
                  {config.idiomas.map((i) => (
                    <a key={i} href={linkDoIdioma(i)} hrefLang={i} lang={i} aria-current={i === idioma || undefined} className={i === idioma ? '' : 'sublinha'}>
                      {i === 'pt' ? 'Português' : 'English'}
                    </a>
                  ))}
                </p>
              ) : null}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}

/* ============================== Filme (hero preso com três cenas) ============================== */
/*
 * Desempenho: tudo o que anda aqui anda por transform/opacity (a placa de vídeo compõe sem redesenhar).
 * - A janela entre as palavras não é um clip-path animado: é uma caixa com overflow:hidden que escala
 *   (.filme__janela) e, dentro dela, o conteúdo com a escala inversa (.filme__conteudo).
 * - A cortina curva das cenas é uma moldura arredondada mais alta que a tela que só desliza para cima;
 *   quando chega, a curva fica acima da tela.
 * - A primeira cena é o vídeo tocando (escolha do cliente: a sequência de quadros presa à rolagem, como na
 *   referência, ficava "aos pulos" com só 72 quadros). Sem filtro: o tom vem de uma camada parada por cima.
 */

const ABERTURA = 0.8; // telas de rolagem para a miniatura virar tela cheia
const POR_CENA = 1.5; // telas por cena
const ESPERA = 1; // tela parada enquanto o cardápio sobe por cima
export function Filme({ iniciar, reduzido }: { iniciar: boolean; reduzido: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const janela = useRef<HTMLDivElement>(null);
  const conteudo = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [pausado, setPausado] = useState(reduzido);
  const [cena, setCena] = useState(0);
  const [rolou, setRolou] = useState(false);
  const n = filme.cenas.length;

  // Carregamento sob demanda: cada vídeo só baixa quando a cena dele está na tela (depois do
  // preloader); o da cena seguinte, só quando o visitante começa a rolar. Com movimento reduzido,
  // nenhum vídeo baixa: fica o pôster.
  const liberado = reduzido || !iniciar ? -1 : Math.min(n - 1, rolou ? cena + 1 : cena);
  const [baixar, setBaixar] = useState(-1);
  useEffect(() => setBaixar((b) => Math.max(b, liberado)), [liberado]);

  // só toca o vídeo da cena que está na tela; os outros ficam parados
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v || i > baixar) return;
      if (pausado || i !== cena) v.pause();
      else v.play().catch(() => setPausado(true));
    });
  }, [pausado, cena, baixar]);

  useLayoutEffect(() => {
    if (!raiz.current) return;
    const ctx = gsap.context(() => {
      const palco = raiz.current!;
      let caixa = { W: 0, H: 0, sw: 0, sh: 0, cx: 0, cy: 0 };
      const medir = () => {
        const p = palco.getBoundingClientRect();
        const s = slot.current!.getBoundingClientRect();
        caixa = { W: p.width, H: p.height, sw: s.width, sh: s.height, cx: s.left - p.left + s.width / 2, cy: s.top - p.top + s.height / 2 };
      };
      /** k = 0: janela do tamanho da miniatura; k = 1: tela cheia. Só transform. */
      const abrir = (k: number) => {
        const { W, H, sw, sh, cx, cy } = caixa;
        if (!W) return;
        const sx = sw / W + (1 - sw / W) * k;
        const sy = sh / H + (1 - sh / H) * k;
        const x = (cx - W / 2) * (1 - k);
        const y = (cy - H / 2) * (1 - k);
        janela.current!.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sx}, ${sy})`;
        conteudo.current!.style.transform = `scale(${1 / sx}, ${1 / sy})`;
      };
      medir();
      abrir(0);
      if (reduzido) {
        const r = () => {
          medir();
          abrir(0);
        };
        window.addEventListener('resize', r);
        return () => window.removeEventListener('resize', r);
      }
      const cenasEl = gsap.utils.toArray<HTMLElement>('.filme__cena');
      const total = ABERTURA + POR_CENA * n + ESPERA;
      const proxy = { k: 0 };
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: palco,
          start: 'top top',
          end: () => `+=${window.innerHeight * total}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onRefresh: () => {
            medir();
            abrir(proxy.k);
          },
          onUpdate: (st) => {
            const t = st.progress * total;
            setCena(Math.max(0, Math.min(n - 1, Math.floor((t - ABERTURA) / POR_CENA))));
            if (st.progress > 0.01) setRolou(true);
          },
        },
      });
      // 1) a miniatura entre as palavras abre até a tela cheia; as palavras saem na mesma medida
      tl.to(proxy, { k: 1, duration: ABERTURA, ease: 'power1.inOut', onUpdate: () => abrir(proxy.k) }, 0)
        .to('.hero__a', { x: () => -(palco.querySelector('.hero__a')!.getBoundingClientRect().right - palco.getBoundingClientRect().left) - 24, duration: ABERTURA, ease: 'power1.inOut' }, 0)
        .to('.hero__b', { x: () => palco.getBoundingClientRect().right - palco.querySelector('.hero__b')!.getBoundingClientRect().left + 24, duration: ABERTURA, ease: 'power1.inOut' }, 0)
        .to('.hero__pe', { opacity: 0, y: 12, duration: 0.12 }, 0)
        .fromTo('.filme__sombra', { opacity: 0 }, { opacity: 1, duration: 0.3 }, ABERTURA - 0.3)
        .fromTo('.filme__hud', { opacity: 0 }, { opacity: 1, duration: 0.2 }, ABERTURA - 0.2)
        .fromTo('.filme__barra i', { scaleX: 0 }, { scaleX: 1, duration: POR_CENA * n }, ABERTURA);
      // 2) cada cena: a imagem "anda" (escala) e a seguinte sobe com a moldura curva
      cenasEl.forEach((el, i) => {
        const ini = ABERTURA + POR_CENA * i;
        tl.fromTo(el.querySelector('.filme__imagem'), { scale: 1.16 }, { scale: 1, duration: POR_CENA + 0.5 }, Math.max(0, ini - 0.5));
        if (i > 0) tl.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: 'power1.inOut' }, ini - 0.5);
        const leg = palco.querySelectorAll('.legenda')[i];
        tl.fromTo(leg.querySelectorAll('.linha > span'), { yPercent: 115 }, { yPercent: 0, duration: 0.22, stagger: 0.05, ease: 'power3.out' }, ini + 0.08)
          .fromTo(leg.querySelectorAll('.legenda__rotulo, .legenda__texto'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.2 }, ini + 0.14)
          .fromTo(leg, { opacity: 1 }, { opacity: 0, duration: 0.16, immediateRender: false }, ini + POR_CENA - (i === n - 1 ? -0.2 : 0.55));
      });
      tl.to({}, { duration: ESPERA - 0.2 });
    }, raiz);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduzido, n]);

  // entrada depois do preloader
  useLayoutEffect(() => {
    if (reduzido) return;
    const ctx = gsap.context(() => {
      gsap.set('.hero__a > span, .hero__b > span', { yPercent: 110 });
      gsap.set('.hero__pe, .hero__pausa', { opacity: 0 });
      gsap.set(janela.current, { opacity: 0 });
      if (!iniciar) return;
      gsap
        .timeline({ defaults: { ease: 'expo.out' }, onComplete: () => travarScroll(false) })
        .to(janela.current, { opacity: 1, duration: 0.8 }, 0)
        .to('.hero__a > span, .hero__b > span', { yPercent: 0, duration: 1, stagger: 0.1 }, 0.05)
        .to('.hero__pe, .hero__pausa', { opacity: 1, duration: 0.8 }, 0.5);
    }, raiz);
    return () => ctx.kill();
  }, [iniciar, reduzido]);

  return (
    <section ref={raiz} id="inicio" className="filme" aria-labelledby="hero-titulo">
      <div ref={janela} className="filme__janela">
        <div ref={conteudo} className="filme__conteudo">
          {filme.cenas.map((c, i) => (
            <div key={c.rotulo} className={`filme__cena ${i > 0 ? 'filme__cena--sobe' : ''}`} style={{ zIndex: i + 1 }}>
              {i === 0 || c.video ? (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  className="filme__imagem"
                  muted
                  loop
                  playsInline
                  autoPlay={i === 0 && !reduzido}
                  preload={i <= baixar ? 'auto' : 'none'}
                  poster={i === 0 ? filme.poster : c.foto.src}
                  aria-label={c.foto.alt}
                  src={i <= baixar ? (i === 0 ? filme.video : c.video) : undefined}
                />
              ) : (
                <img className="filme__imagem" src={c.foto.src} alt={c.foto.alt} decoding="async" />
              )}
            </div>
          ))}
          <div className="filme__tom" aria-hidden="true" />
          <div className="filme__sombra" aria-hidden="true" />
        </div>
      </div>

      <h1 id="hero-titulo" className="hero__linha">
        <span className="hero__a">
          <span>{config.marca.palavra1}</span>
        </span>
        <span ref={slot} className="hero__miniatura">
          {' '}
        </span>
        <span className="hero__b">
          <span>{config.marca.palavra2}</span>
        </span>
      </h1>

      <div className="hero__pe">
        <p className="hero__descricao">{tx(config.descricao)}</p>
        <div className="hero__links">
          <a className="sublinha" href="#cardapio">
            {ui.heroCardapio}
          </a>
          <a className="sublinha" href={config.secoes.visite ? '#visite' : '#contato'}>
            {ui.heroHorarios}
          </a>
        </div>
      </div>

      <div className="legendas">
        {filme.cenas.map((c, i) => (
          <article key={c.rotulo} className="legenda" aria-hidden={cena !== i}>
            <p className="legenda__rotulo rotulo">
              {String(i + 1).padStart(2, '0')} · {c.rotulo}
            </p>
            <h2 className="legenda__titulo">
              {c.titulo.map((l) => (
                <span key={l} className="linha">
                  <span>{l}</span>
                </span>
              ))}
            </h2>
            <p className="legenda__texto">{c.texto}</p>
          </article>
        ))}
      </div>

      <div className="filme__hud rotulo" aria-hidden="true">
        <span>
          <b>{String(cena + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}
        </span>
        <span className="filme__barra">
          <i />
        </span>
      </div>

      <button
        type="button"
        className="hero__pausa"
        aria-pressed={pausado}
        aria-label={pausado ? ui.reproduzir : ui.pausar}
        onClick={() => setPausado((p) => !p)}
      >
        {pausado ? <i className="tri" /> : (<><i /><i /></>)}
      </button>
    </section>
  );
}
