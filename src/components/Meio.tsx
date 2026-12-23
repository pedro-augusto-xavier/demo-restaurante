import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { config } from '../config/restaurante';
import { formatarPreco, fusoHorario, secoes } from '../data/cardapio';
import { ambientes, dia, telas } from '../data/pagina';
import { carrinho, useCarrinho } from '../lib/carrinho';
import { tx } from '../lib/idioma';
import { curvaDeEntrada, gsap, rolarPara, ScrollTrigger } from '../lib/movimento';
import { ui } from '../lib/textos';
import { SeloPet } from './SeloPet';

const PEDIDO = config.secoes.pedido;

const hoje = () => new Intl.DateTimeFormat(ui.locale, { weekday: 'long', timeZone: fusoHorario }).format(new Date());

/* ============================== Cardápio preso ============================== */

const PASSO = 0.6; // telas de rolagem por tela do cardápio
const N = telas.length;

/** Botão "+" do prato: põe no pedido para retirada; depois mostra quantos já estão no pedido. */
function MaisUm({ id, nome }: { id: string; nome: string }) {
  const qtd = useCarrinho()[id] ?? 0;
  return (
    <button
      type="button"
      className={`cardapio__mais ${qtd ? 'is-no-pedido' : ''}`}
      onClick={() => carrinho.adicionar(id)}
      aria-label={qtd ? `${ui.pedido.adicionar(nome)} (${ui.pedido.noPedido(qtd)})` : ui.pedido.adicionar(nome)}
    >
      {qtd || '+'}
    </button>
  );
}

function Linhas({ i }: { i: number }) {
  const t = telas[i];
  return (
    <>
      {t.categorias.map((c) => (
        <div key={c.nome} className="cardapio__grupo">
          {t.categorias.length > 1 ? (
            <p className="cardapio__sub rotulo" data-sobe>
              <span>{c.nome}</span>
            </p>
          ) : null}
          {c.itens.map((it) => (
            <div key={it.nome} className="cardapio__linha" data-sobe>
              <div className={`cardapio__linha-dentro ${PEDIDO ? 'com-mais' : ''}`}>
                <span className="cardapio__nome">{it.nome}</span>
                <span className="cardapio__preco">{formatarPreco(it.preco)}</span>
                {PEDIDO && it.preco !== null ? <MaisUm id={it.id} nome={it.nome} /> : null}
                {it.descricao ? <span className="cardapio__desc">{it.descricao}</span> : null}
              </div>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

export function Cardapio({ reduzido }: { reduzido: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const gatilho = useRef<ScrollTrigger | null>(null);
  const [ativa, setAtiva] = useState(0);
  const anterior = useRef(0);

  useLayoutEffect(() => {
    if (reduzido || !raiz.current) return;
    const total = N * PASSO + 1; // +1 tela parada enquanto a próxima seção sobe por cima
    const ctx = gsap.context(() => {
      curvaDeEntrada(raiz.current!);
      const st = ScrollTrigger.create({
        trigger: raiz.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * total}`,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (s) => setAtiva(Math.min(N - 1, Math.floor((s.progress * total) / PASSO))),
      });
      gatilho.current = st;
    }, raiz);
    return () => ctx.revert();
  }, [reduzido]);

  // as 12 fotos do disco são decodificadas antes, com a página ociosa (senão a decodificação cai no meio da troca)
  useEffect(() => {
    if (reduzido) return;
    const id = window.setTimeout(() => {
      raiz.current?.querySelectorAll<HTMLImageElement>('.cardapio__camada img').forEach((img) => img.decode?.().catch(() => {}));
    }, 2500);
    return () => window.clearTimeout(id);
  }, [reduzido]);

  // troca de tela: o anel gira 30° (uma marca), a foto abre em círculo, a palavra e as linhas sobem
  useLayoutEffect(() => {
    if (reduzido || !raiz.current) return;
    const de = anterior.current;
    anterior.current = ativa;
    const ctx = gsap.context(() => {
      const camadas = gsap.utils.toArray<HTMLElement>('.cardapio__camada');
      // GPU: só a foto atual e a que está saindo ficam visíveis (as outras não são compostas a cada quadro)
      camadas.forEach((f, i) => {
        f.style.zIndex = i === ativa ? '3' : i === de ? '2' : '1';
        f.style.visibility = i === ativa || i === de ? 'visible' : 'hidden';
        // se uma troca anterior foi interrompida no meio, as outras camadas voltam inteiras
        if (i !== ativa) {
          f.style.transform = '';
          f.querySelector('img')!.style.transform = '';
        }
      });
      gsap.to('.cardapio__anel', { rotation: ativa * 30, duration: 0.9, ease: 'power3.inOut', transformOrigin: '50% 50%' });
      if (de !== ativa) {
        // o círculo abre do centro sobre a foto anterior. Só transform (nada é redesenhado):
        // a camada (redonda) escala de 0 a 1 e a foto dentro dela recebe a escala inversa + um leve assentar.
        const camada = camadas[ativa];
        const img = camada.querySelector('img')!;
        const giro = -6 * Math.sign(ativa - de);
        const p = { k: 0 };
        gsap.to(p, {
          k: 1,
          duration: 1,
          ease: 'expo.out',
          // scale3d: camada própria só durante a animação; no fim tudo volta ao normal e a foto de baixo some
          onUpdate: () => {
            const s = Math.max(0.001, p.k);
            camada.style.transform = `scale3d(${s}, ${s}, 1)`;
            img.style.transform = `scale3d(${(1.14 - 0.14 * p.k) / s}, ${(1.14 - 0.14 * p.k) / s}, 1) rotate(${giro * (1 - p.k)}deg)`;
          },
          onComplete: () => {
            camada.style.transform = '';
            img.style.transform = '';
            camadas[de].style.visibility = 'hidden';
          },
        });
      }
      gsap.fromTo('.cardapio__palavra > span', { yPercent: 110 * (ativa >= de ? 1 : -1) }, { yPercent: 0, duration: 0.8, ease: 'expo.out' });
      gsap.fromTo('.cardapio__lista [data-sobe] > *', { yPercent: 105 }, { yPercent: 0, duration: 0.7, stagger: 0.035, ease: 'expo.out' });
    }, raiz);
    return () => ctx.kill();
  }, [ativa, reduzido]);

  const irPara = (i: number) => {
    const st = gatilho.current;
    if (st) rolarPara(st.start + (i + 0.5) * PASSO * window.innerHeight);
  };

  if (reduzido) {
    return (
      <section id="cardapio" className="cardapio cardapio--lista" aria-labelledby="cardapio-titulo">
        <h2 id="cardapio-titulo" className="titulo">
          {ui.cardapio}
        </h2>
        {telas.map((t, i) => (
          <div key={t.nome} className="cardapio__bloco">
            <h3 className="cardapio__palavra">{t.nome}</h3>
            <Linhas i={i} />
          </div>
        ))}
      </section>
    );
  }

  const tela = telas[ativa];
  const quadro = config.secoes.quadroDeGiz && ativa === 0;
  return (
    <section ref={raiz} id="cardapio" className="cardapio" aria-labelledby="cardapio-titulo">
      <div className="tampa" aria-hidden="true" />
      <div className="cardapio__cabeca">
        <p className="rotulo">{ui.cardapioRotulo}</p>
        <h2 id="cardapio-titulo" className="cardapio__palavra" key={ativa}>
          <span>{tela.nome}</span>
        </h2>
        <div className="cardapio__partes" role="group" aria-label={ui.partesCardapio}>
          {secoes.map((s) => (
            <button key={s.id} type="button" className="sublinha" aria-pressed={s.id === tela.secao} onClick={() => irPara(telas.findIndex((t) => t.secao === s.id))}>
              {s.nome}
            </button>
          ))}
        </div>
        <ol className="cardapio__indice" aria-label={ui.telas}>
          {telas.map((t, i) =>
            t.secao === tela.secao ? (
              <li key={t.nome} className={i === ativa ? 'is-on' : ''}>
                <button type="button" aria-current={i === ativa || undefined} onClick={() => irPara(i)}>
                  {t.nome}
                </button>
              </li>
            ) : null,
          )}
        </ol>
      </div>

      <figure className="cardapio__foto">
        <svg className="cardapio__anel" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="98" />
          {Array.from({ length: 12 }, (_, k) => (
            <line key={k} x1="100" y1="0" x2="100" y2={k % 3 === 0 ? 9 : 5} transform={`rotate(${k * 30} 100 100)`} />
          ))}
        </svg>
        <div className="cardapio__disco">
          {telas.map((t, i) => (
            <div key={t.nome} className="cardapio__camada" style={{ zIndex: i === 0 ? 3 : 1 }}>
              <img src={t.foto.src} alt={i === ativa ? t.foto.alt : ''} aria-hidden={i !== ativa || undefined} decoding="async" />
            </div>
          ))}
        </div>
      </figure>

      {/* as Sugestões do Chef ficam no quadro de giz, como na casa */}
      <div className={`cardapio__lista ${quadro ? 'is-quadro' : ''}`} key={ativa}>
        {quadro ? (
          <p className="quadro__dia" data-sobe>
            <span>{ui.hojeDia(hoje())}</span>
          </p>
        ) : null}
        <Linhas i={ativa} />
      </div>

      <p className="cardapio__nota rotulo">{tx(config.cardapio.nota)}</p>
      <p className="cardapio__conta rotulo" aria-hidden="true">
        <b>{ativa + 1}</b> / {N}
      </p>
    </section>
  );
}

/* ============================== A casa (três ambientes, fotos em paralaxe) ============================== */

/** Deslocamento de paralaxe (px) de cada uma das quatro fotos: a parada, as outras em velocidades diferentes. */
const PARALAXE = [0, 56, 30, -44];

export function Casa({ reduzido }: { reduzido: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reduzido || !raiz.current) return;
    const ctx = gsap.context(() => {
      curvaDeEntrada(raiz.current!);
      gsap.utils.toArray<HTMLElement>('.ph').forEach((ph) => {
        gsap.fromTo(ph.querySelector('.ph__quadro'), { clipPath: 'inset(100% 0% 0% 0% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: ph, start: 'top 92%', once: true } });
        gsap.fromTo(ph.querySelector('.ph__legenda > span'), { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: ph, start: 'top 85%', once: true } });
        const v = Number(ph.dataset.v);
        if (v) gsap.fromTo(ph.querySelector('.ph__move'), { y: -v }, { y: v, ease: 'none', scrollTrigger: { trigger: ph, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>('.ambiente__texto').forEach((t) => {
        gsap.fromTo(t.querySelectorAll('.linha > span, .mascara > span'), { yPercent: 115 }, { yPercent: 0, duration: 0.95, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 82%', once: true } });
      });
    }, raiz);
    return () => ctx.revert();
  }, [reduzido]);

  return (
    <section ref={raiz} id="casa" className="casa" aria-labelledby="casa-titulo">
      <div className="tampa" aria-hidden="true" />
      <h2 id="casa-titulo" className="sr-only">
        {ui.casa}
      </h2>
      {ambientes.map((a, n) => (
        <article key={a.rotulo} className={`ambiente ${n % 2 ? 'ambiente--d' : ''}`}>
          <div className="ambiente__texto">
            <p className="rotulo mascara">
              <span>{a.rotulo}</span>
            </p>
            <h3 className="ambiente__nome">
              {a.nome.map((l) => (
                <span key={l} className="linha">
                  <span>{l}</span>
                </span>
              ))}
            </h3>
            <p className="ambiente__ficha mascara">
              <span>{a.ficha}</span>
            </p>
            <p className="ambiente__frase mascara">
              <span>{a.frase}</span>
            </p>
            {config.secoes.seloPet && n === 1 ? <SeloPet className="ambiente__selo" /> : null}
          </div>
          <div className="ambiente__campo">
            {a.fotos.map((f, k) => (
              <figure key={f.legenda} className={`ph ph--${'abcd'[k]}`} data-v={PARALAXE[k]}>
                <figcaption className="ph__legenda rotulo">
                  <span>{f.legenda}</span>
                </figcaption>
                <div className="ph__quadro">
                  <div className="ph__move">
                    <img src={f.src} alt={f.legenda} loading="lazy" decoding="async" />
                  </div>
                </div>
              </figure>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

/* ============================== O dia (mostrador com ponteiro) ============================== */

const CX = 500;
const CY = 490;
const R = 440;
const R0 = 250; // o ponteiro começa aqui: o centro é da hora escrita
const DURA = 2.6; // telas de rolagem do ponteiro

function horaEm(t: number) {
  const min = Math.round((dia.abre * 60 + t * (dia.fecha - dia.abre) * 60) / 5) * 5;
  return ui.relogio(Math.floor(min / 60), min % 60);
}

export function Dia({ reduzido }: { reduzido: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const agulha = useRef<SVGLineElement>(null);
  const ponta = useRef<SVGCircleElement>(null);
  const hora = useRef<HTMLElement>(null);
  // só muda quando um momento novo acende (o relógio é atualizado direto no DOM, sem re-render)
  const [t, setT] = useState(reduzido ? 1 : 0);

  useLayoutEffect(() => {
    if (reduzido || !raiz.current) return;
    const ctx = gsap.context(() => {
      curvaDeEntrada(raiz.current!);
      gsap.fromTo(raiz.current!.querySelectorAll('.dia__titulo .linha > span'), { yPercent: 115 }, { yPercent: 0, duration: 0.95, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: raiz.current, start: 'top 55%', once: true } });
      const total = DURA + 1;
      ScrollTrigger.create({
        trigger: raiz.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * total}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          const p = gsap.utils.clamp(0, 1, (st.progress * total) / DURA);
          const a = Math.PI * (1 - p);
          const x = CX + R * Math.cos(a);
          const y = CY - R * Math.sin(a);
          agulha.current?.setAttribute('x1', (CX + R0 * Math.cos(a)).toFixed(1));
          agulha.current?.setAttribute('y1', (CY - R0 * Math.sin(a)).toFixed(1));
          agulha.current?.setAttribute('x2', x.toFixed(1));
          agulha.current?.setAttribute('y2', y.toFixed(1));
          ponta.current?.setAttribute('cx', x.toFixed(1));
          ponta.current?.setAttribute('cy', y.toFixed(1));
          if (hora.current) hora.current.textContent = horaEm(p);
          const marco = dia.momentos.reduce((acc, m) => (p >= m.em ? m.em : acc), 0);
          setT(marco);
        },
      });
    }, raiz);
    return () => ctx.revert();
  }, [reduzido]);

  const atual = dia.momentos.reduce((acc, m, i) => (t >= m.em ? i : acc), -1);
  return (
    <section ref={raiz} id="dia" className={`dia ${reduzido ? 'dia--parado' : ''}`} aria-labelledby="dia-titulo">
      <div className="tampa" aria-hidden="true" />
      <div className="dia__cabeca">
        <h2 id="dia-titulo" className="dia__titulo titulo">
          {dia.titulo.map((l) => (
            <span key={l} className="linha">
              <span>{l}</span>
            </span>
          ))}
        </h2>
        <p className="dia__texto">{dia.texto}</p>
      </div>

      <div className="mostrador" aria-hidden="true">
        <svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMax meet">
          <path className="mostrador__arco" d={`M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}`} />
          <g className="mostrador__marcas">
            {Array.from({ length: 29 }, (_, k) => {
              const a = Math.PI * (1 - k / 28);
              const r2 = R - (k % 4 === 0 ? 16 : 8);
              return <line key={k} x1={CX + R * Math.cos(a)} y1={CY - R * Math.sin(a)} x2={CX + r2 * Math.cos(a)} y2={CY - r2 * Math.sin(a)} />;
            })}
          </g>
          <line ref={agulha} className="mostrador__agulha" x1={reduzido ? CX + R0 : CX - R0} y1={CY} x2={reduzido ? CX + R : CX - R} y2={CY} />
          <circle ref={ponta} className="mostrador__ponta" cx={reduzido ? CX + R : CX - R} cy={CY} r="5" />
        </svg>
        <span className="mostrador__fim mostrador__fim--a rotulo">{ui.hora(`${dia.abre}:00`)}</span>
        <span className="mostrador__fim mostrador__fim--b rotulo">{ui.hora(`${dia.fecha}:00`)}</span>
      </div>

      <ol className="momentos">
        {dia.momentos.map((m, i) => (
          <li
            key={m.hora}
            className={`momento momento--${i + 1} ${t >= m.em ? 'is-on' : ''} ${i === atual ? 'is-atual' : ''}`}
            style={{ ['--giro' as string]: `${[-3, 2.5, -2, 3][i]}deg` }}
          >
            <p className="momento__hora rotulo mascara">
              <span>{m.hora}</span>
            </p>
            <p className="momento__texto mascara">
              <span>
                <strong>{m.nome}.</strong> {m.texto}
              </span>
            </p>
            <figure className="momento__foto">
              <img src={m.foto} alt="" loading="lazy" decoding="async" />
            </figure>
          </li>
        ))}
      </ol>

      <p className="dia__leitura" aria-live="off">
        <b ref={hora}>{horaEm(t)}</b>
        <span className="rotulo">{atual >= 0 ? dia.momentos[atual].nome : ui.antesDeAbrir}</span>
      </p>
    </section>
  );
}
