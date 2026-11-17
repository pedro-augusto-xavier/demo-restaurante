import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { config } from '../config/restaurante';
import { fusoHorario, horarios, mapsLink, restaurante, whatsappLink } from '../data/cardapio';
import { horariosReserva } from '../data/pagina';
import { enviar, mensagemDeErro } from '../lib/api';
import { useStatus } from '../lib/horario';
import { idioma, tx } from '../lib/idioma';
import { curvaDeEntrada, gsap, rolarPara } from '../lib/movimento';
import { ui } from '../lib/textos';
import { AvisoDemo, CampoRobo, NomeTelefone } from './Campos';
import { Renda } from './Renda';

const DIAS = ui.diasTitulo;
const CURTO = ui.diasCurto;

/** Dia da semana (0 = domingo), data AAAA-MM-DD, dia do mês, hora e minutos desde 0h, no fuso do restaurante. */
function noFuso(d: Date) {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: fusoHorario,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  const hora = Number(g('hour'));
  return {
    sem: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')),
    iso: `${g('year')}-${g('month')}-${g('day')}`,
    dia: Number(g('day')),
    hora,
    minutos: hora * 60 + Number(g('minute')),
  };
}

function useTitulo(raiz: React.RefObject<HTMLElement | null>, ativo: boolean) {
  useLayoutEffect(() => {
    if (!ativo || !raiz.current) return;
    const ctx = gsap.context(() => {
      curvaDeEntrada(raiz.current!);
      gsap.fromTo(raiz.current!.querySelectorAll('.titulo .linha > span'), { yPercent: 115 }, { yPercent: 0, duration: 0.95, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: raiz.current!.querySelector('.titulo'), start: 'top 88%', once: true } });
    }, raiz);
    return () => ctx.revert();
  }, [raiz, ativo]);
}

/* ============================== Visite ============================== */

export function Visite({ reduzido }: { reduzido: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const status = useStatus();
  const hoje = noFuso(new Date()).sem;
  useTitulo(raiz, !reduzido);
  useLayoutEffect(() => {
    if (reduzido || !raiz.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.visite__foto', { clipPath: 'inset(0% 100% 0% 0% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: '.visite__foto', start: 'top 90%', once: true } });
      gsap.fromTo('.visite__foto img', { y: -70 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.visite__foto', start: 'top bottom', end: 'bottom top', scrub: true } });
    }, raiz);
    return () => ctx.revert();
  }, [reduzido]);
  const ordem = [1, 2, 3, 4, 5, 6, 0]; // segunda a domingo
  return (
    <section ref={raiz} id="visite" className="visite" aria-labelledby="visite-titulo">
      <div className="tampa" aria-hidden="true" />
      <div className="visite__dentro">
        <figure className="visite__foto">
          <div className="visite__janela">
            <img src={config.visite.foto.src} alt={tx(config.visite.foto.alt)} loading="lazy" decoding="async" />
          </div>
        </figure>
        <div className="visite__copia">
          <h2 id="visite-titulo" className="titulo">
            <span className="linha">
              <span>{tx(config.visite.titulo[0])}</span>
            </span>
            <span className="linha">
              <span>{tx(config.visite.titulo[1])}</span>
            </span>
          </h2>
          <p className={`visite__agora ${status.aberto ? 'is-aberto' : ''}`}>
            <i aria-hidden="true" />
            <span>
              {status.titulo} · {status.detalhe}
            </span>
          </p>
          <table className="visite__horas">
            <caption className="sr-only">{ui.horarioCaption}</caption>
            <tbody>
              {ordem.map((d) => (
                <tr key={d} className={d === hoje ? 'is-hoje' : ''}>
                  <th scope="row">{DIAS[d]}</th>
                  <td>{horarios[d] ? ui.faixaHoras(horarios[d]!.abre, horarios[d]!.fecha) : ui.fechado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Renda tipo="faixa" cor="var(--renda-cor)" furo="var(--renda-furo)" className="visite__renda" />
        <dl className="visite__info">
          <div>
            <dt className="rotulo">{ui.endereco}</dt>
            <dd>
              {restaurante.endereco[0]}
              <br />
              <a className="sublinha" href={mapsLink} target="_blank" rel="noopener noreferrer">
                {ui.abrirMapa}
              </a>
            </dd>
          </div>
          {config.visite.info.map((x) => (
            <div key={tx(x.rotulo)}>
              <dt className="rotulo">{tx(x.rotulo)}</dt>
              <dd>
                {tx(x.texto)}
                {x.link ? (
                  <>
                    <br />
                    <a
                      className="sublinha"
                      href={linkDe(tx(x.link.href))}
                      {...(tx(x.link.href).startsWith('#') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                    >
                      {tx(x.link.texto)}
                    </a>
                  </>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ============================== Reservar ============================== */

/** Próximos três dias em que a casa abre (hoje só entra se ainda der tempo de chegar). */
function proximosDias() {
  const out: { iso: string; rotulo: string }[] = [];
  const agora = new Date();
  for (let i = 0; i < 10 && out.length < 3; i++) {
    const f = noFuso(new Date(agora.getTime() + i * 86_400_000));
    const h = horarios[f.sem];
    if (!h || (i === 0 && noFuso(agora).hora >= h.fecha - 2)) continue;
    out.push({ iso: f.iso, rotulo: i === 0 ? ui.hoje : i === 1 ? ui.amanhaTitulo : `${CURTO[f.sem]} ${f.dia}` });
  }
  return out;
}

const PESSOAS = config.reserva.pessoas;
/** Antecedência mínima para um horário de hoje (a mesma regra do servidor). */
const ANTECEDENCIA = 30;
const minutosDe = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** "whatsapp:mensagem" na configuração vira o link do WhatsApp com a mensagem pronta. */
function linkDe(href: string) {
  return href.startsWith('whatsapp:') ? whatsappLink(href.slice('whatsapp:'.length)) : href;
}

function Opcao({ nome, i, sel, onSel, desligada, children }: { nome: string; i: number; sel: number; onSel: (i: number) => void; desligada?: boolean; children: React.ReactNode }) {
  return (
    <label className="pilula">
      <input type="radio" name={nome} checked={sel === i} disabled={desligada} onChange={() => onSel(i)} />
      <span>{children}</span>
    </label>
  );
}

type Envio = { estado: 'montando' | 'enviando' } | { estado: 'feito'; codigo: string; resumo: string };

export function Reservar({ reduzido }: { reduzido: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const frase = useRef<HTMLSpanElement>(null);
  const dias = useMemo(proximosDias, []);
  const [d, setD] = useState(0);
  const [h, setH] = useState(0);
  const [p, setP] = useState(0);
  const [festa, setFesta] = useState(false);
  const [envio, setEnvio] = useState<Envio>({ estado: 'montando' });
  const [erro, setErro] = useState('');
  const contato = useRef({ nome: '', telefone: '' });
  const feito = useRef<HTMLDivElement>(null);
  useTitulo(raiz, !reduzido);

  // A confirmação é bem mais curta que o formulário: no celular ela ficava acima da tela e a pessoa
  // via só o rodapé. Traz a confirmação para o meio da tela e leva o foco do teclado junto.
  useEffect(() => {
    const el = feito.current;
    if (envio.estado !== 'feito' || !el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      rolarPara(Math.max(0, window.scrollY + r.top - (window.innerHeight - r.height) / 2), 0.8);
    }
    el.focus({ preventScroll: true });
  }, [envio.estado]);
  // a frase troca subindo de trás da máscara
  useLayoutEffect(() => {
    if (reduzido || !frase.current) return;
    gsap.fromTo(frase.current, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' });
  }, [h, reduzido]);

  // Hoje: horários sem a antecedência mínima ficam desligados.
  const agora = noFuso(new Date());
  const passou = (i: number) => dias[d]?.iso === agora.iso && minutosDe(horariosReserva[i].h) < agora.minutos + ANTECEDENCIA;
  useEffect(() => {
    if (passou(h)) {
      const livre = horariosReserva.findIndex((_, i) => !passou(i));
      if (livre >= 0) setH(livre);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);

  const resumo = `${dias[d]?.rotulo ?? ''}, ${horariosReserva[h].rotulo}, ${ui.pessoas(PESSOAS[p])}`;

  async function reservar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    contato.current = { nome: String(form.get('nome') ?? ''), telefone: String(form.get('telefone') ?? '') };
    setErro('');
    setEnvio({ estado: 'enviando' });
    const r = await enviar<{ codigo: string }>('/api/reservas', {
      ...contato.current,
      site: form.get('site'),
      dia: dias[d]?.iso,
      horario: horariosReserva[h].h,
      pessoas: PESSOAS[p],
      comemoracao: festa,
      idioma,
    });
    if (r.ok) setEnvio({ estado: 'feito', codigo: r.dados.codigo, resumo });
    else {
      setErro(mensagemDeErro(r));
      setEnvio({ estado: 'montando' });
    }
  }

  return (
    <section ref={raiz} id="reservar" className="reservar" aria-labelledby="reservar-titulo">
      <div className="tampa" aria-hidden="true" />
      <div className="reservar__dentro">
        <figure className="reservar__foto">
          <img src={config.reserva.foto.src} alt={tx(config.reserva.foto.alt)} loading="lazy" decoding="async" />
        </figure>
        <form className="reservar__form" onSubmit={reservar} aria-busy={envio.estado === 'enviando'}>
          <p className="rotulo">{ui.reservaRotulo}</p>
          <h2 id="reservar-titulo" className="titulo">
            <span className="linha">
              <span>{tx(config.reserva.titulo[0])}</span>
            </span>
            <span className="linha">
              <span>{tx(config.reserva.titulo[1])}</span>
            </span>
          </h2>
          {envio.estado === 'feito' ? (
            <div className="feito" role="status" ref={feito} tabIndex={-1}>
              <p className="feito__titulo">{ui.reservaFeita}</p>
              <p className="feito__codigo">{ui.reservaCodigo(envio.codigo)}</p>
              <p>{envio.resumo}</p>
              {config.demo.ativo ? <AvisoDemo /> : null}
              <button type="button" className="sublinha feito__outra" onClick={() => setEnvio({ estado: 'montando' })}>
                {ui.reservaOutra}
              </button>
            </div>
          ) : (
            <>
              <fieldset className="opcao">
                <legend className="rotulo">{ui.dia}</legend>
                <div className="opcao__pilulas">
                  {dias.map((x, i) => (
                    <Opcao key={x.iso} nome="dia" i={i} sel={d} onSel={setD}>
                      {x.rotulo}
                    </Opcao>
                  ))}
                </div>
              </fieldset>
              <fieldset className="opcao">
                <legend className="rotulo">{ui.horario}</legend>
                <div className="opcao__pilulas">
                  {horariosReserva.map((x, i) => (
                    <Opcao key={x.h} nome="hora" i={i} sel={h} onSel={setH} desligada={passou(i)}>
                      {x.rotulo}
                    </Opcao>
                  ))}
                </div>
              </fieldset>
              <fieldset className="opcao">
                <legend className="rotulo">{ui.mesa}</legend>
                <div className="opcao__pilulas">
                  {PESSOAS.map((x, i) => (
                    <Opcao key={x} nome="pessoas" i={i} sel={p} onSel={setP}>
                      {ui.pessoas(x)}
                    </Opcao>
                  ))}
                </div>
              </fieldset>
              <p className="reservar__frase mascara" aria-live="polite">
                <span ref={frase}>{horariosReserva[h].frase}</span>
              </p>
              <label className="reservar__festa">
                <input type="checkbox" checked={festa} onChange={(e) => setFesta(e.target.checked)} />
                <span className="reservar__caixa" aria-hidden="true" />
                {tx(config.reserva.extra)}
              </label>
              <NomeTelefone prefixo="reserva" {...contato.current} />
              <CampoRobo />
              {config.demo.ativo ? <AvisoDemo /> : null}
              <p className="erro-envio" role="alert">
                {erro}
              </p>
              <button type="submit" className="reservar__botao" disabled={envio.estado === 'enviando'}>
                <span>{envio.estado === 'enviando' ? ui.enviando : ui.reservarBotao(resumo)}</span>
                <span className="reservar__seta" aria-hidden="true">
                  →
                </span>
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}


/* ============================== Rodapé ============================== */

export function Rodape({ reduzido }: { reduzido: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const status = useStatus();
  useLayoutEffect(() => {
    if (reduzido || !raiz.current) return;
    const ctx = gsap.context(() => {
      curvaDeEntrada(raiz.current!);
      // a miniatura entre as palavras abre do centro para os lados, espelhando o hero
      gsap.fromTo('.rodape__miniatura', { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: raiz.current, start: 'top 55%', end: 'top 12%', scrub: true } });
    }, raiz);
    return () => ctx.revert();
  }, [reduzido]);
  return (
    <footer ref={raiz} id="contato" className="rodape">
      <div className="tampa" aria-hidden="true" />
      <p className="rodape__linha" aria-label={config.marca.nome}>
        <span className="rodape__a">{config.marca.palavra1}</span>
        <span className="rodape__miniatura">
          <img src={config.rodape.miniatura} alt="" loading="lazy" decoding="async" />
        </span>
        <span className="rodape__b">{config.marca.palavra2}</span>
      </p>
      <Renda tipo="faixa" cor="var(--renda-cor)" furo="var(--renda-furo)" className="rodape__renda" />
      <div className="rodape__colunas">
        <div>
          <p className="rotulo">{ui.visiteRotulo}</p>
          <p>
            {restaurante.endereco[0]}
            <br />
            {restaurante.endereco[1]}
          </p>
        </div>
        <div>
          <p className="rotulo">{ui.horariosRotulo}</p>
          <p>
            {tx(config.horario.resumo)}
            <br />
            {status.titulo} · {status.detalhe}
          </p>
        </div>
        <div>
          <p className="rotulo">{ui.contatoRotulo}</p>
          <p>
            <a className="sublinha" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              WhatsApp {restaurante.whatsappExibicao}
            </a>
            <br />
            <a className="sublinha" href={`https://instagram.com/${restaurante.instagram}`} target="_blank" rel="noopener noreferrer">
              @{restaurante.instagram}
            </a>
          </p>
        </div>
        {restaurante.avaliacao ? (
          <div>
            <p className="rotulo">{ui.avaliacaoRotulo}</p>
            <p>
              {ui.notaEm(restaurante.avaliacao.nota, restaurante.avaliacao.fonte)}
              <br />
              <a className="sublinha" href={restaurante.avaliacao.url} target="_blank" rel="noopener noreferrer">
                {ui.lerAvaliacoes}
              </a>
            </p>
          </div>
        ) : null}
      </div>
      <div className="rodape__base rotulo">
        <span>
          {tx(config.rodape.aviso)}
        </span>
        <a className="sublinha" href="#inicio">
          {ui.topo}
        </a>
      </div>
    </footer>
  );
}

/* ============================== Barra de rolagem própria ============================== */

export function BarraDeRolagem() {
  const polegar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let quadro = 0;
    const on = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        // percurso = altura do trilho (que encolhe com a faixa de demonstração) menos o polegar
        const curso = (polegar.current?.parentElement?.clientHeight ?? window.innerHeight - 12) - 44;
        if (polegar.current) polegar.current.style.transform = `translateY(${(p * curso).toFixed(1)}px)`;
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(quadro);
    };
  }, []);
  return (
    <div className="sbar" aria-hidden="true">
      <div ref={polegar} className="sbar__polegar" />
    </div>
  );
}
