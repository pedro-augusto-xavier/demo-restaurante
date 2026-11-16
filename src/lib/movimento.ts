import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let travado = false;


export function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)';
  const [r, setR] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setR(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return r;
}

/** Scroll suave (Lenis) ligado ao GSAP. Desligado com movimento reduzido. */
export function useScrollSuave(ativo: boolean) {
  useEffect(() => {
    if (!ativo) return;
    lenis = new Lenis({ lerp: 0.11 });
    if (travado) lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, [ativo]);
}

/** Links internos (#secao): param logo abaixo da barra do topo e levam o foco do teclado junto. */
export function useAncoras() {
  useEffect(() => {
    const clique = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute('href')?.slice(1);
      const alvo = id ? document.getElementById(id) : null;
      if (!alvo) return;
      e.preventDefault();
      const y = topoNoDocumento(alvo);
      if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 1.1 });
      else window.scrollTo({ top: Math.max(0, y) });
      history.replaceState(null, '', `#${id}`);
      if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
      alvo.focus({ preventScroll: true });
    };
    document.addEventListener('click', clique);
    return () => document.removeEventListener('click', clique);
  }, []);
}

/**
 * Entradas de uma seção, uma vez, quando ela aparece:
 * - [data-revela]: o texto sobe de trás de uma máscara (títulos e parágrafos), em sequência;
 * - [data-assenta]: as fotos "assentam" como se fossem postas na mesa (descem, giram um pouco e param).
 * Sem JS ou com movimento reduzido, tudo já está no lugar.
 */
export function useEntradas(ref: RefObject<HTMLElement | null>, ativo: boolean) {
  useLayoutEffect(() => {
    if (!ativo || !ref.current) return;
    const ctx = gsap.context(() => {
      const raiz = ref.current!;
      const textos = raiz.querySelectorAll('[data-revela]');
      if (textos.length) {
        gsap.fromTo(
          textos,
          { clipPath: 'inset(0 0 100% 0)', y: 28 },
          {
            clipPath: 'inset(0 0 -20% 0)',
            y: 0,
            duration: 0.9,
            ease: 'expo.out',
            stagger: 0.08,
            clearProps: 'clipPath',
            scrollTrigger: { trigger: raiz, start: 'top 78%', once: true },
          },
        );
      }
      const fotos = raiz.querySelectorAll('[data-assenta]');
      if (fotos.length) {
        gsap.fromTo(
          fotos,
          { y: -46, rotation: (i) => (i % 2 ? -7 : 7), scale: 1.06, opacity: 0 },
          {
            y: 0,
            rotation: 0, // o giro final de cada foto fica na propriedade CSS "rotate"
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: 'back.out(1.5)',
            stagger: 0.14,
            scrollTrigger: { trigger: raiz, start: 'top 72%', once: true },
          },
        );
      }
    }, ref);
    return () => ctx.revert();
  }, [ref, ativo]);
}

/** Trava/destrava a rolagem (preloader e entrada do hero). */
export function travarScroll(travar: boolean) {
  travado = travar;
  if (travar) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = travar ? 'hidden' : '';
}

/** Rola até uma posição do documento: suave com Lenis, direto sem ele. */
export function rolarPara(y: number, duracao = 1.1) {
  if (lenis) lenis.scrollTo(y, { duration: duracao });
  else window.scrollTo({ top: y });
}

/** Posição real de uma seção no documento, mesmo presa (vale o .pin-spacer, que fica no fluxo). */
export function topoNoDocumento(alvo: HTMLElement) {
  const base = (alvo.closest('.pin-spacer') as HTMLElement | null) ?? alvo;
  return base.getBoundingClientRect().top + window.scrollY;
}

/**
 * Borda curva de entrada. A seção tem uma "tampa" (div.tampa, primeiro filho): uma cúpula da cor da seção
 * logo acima dela, que cobre o fim da seção anterior. Só a escala vertical da tampa muda (transform),
 * então nada é redesenhado durante a rolagem.
 * Perfil medido na referência: a curva fica cheia enquanto a seção sobe e só achata no trecho final.
 * Chamar dentro de um gsap.context.
 */
export function curvaDeEntrada(alvo: HTMLElement) {
  const tampa = alvo.querySelector<HTMLElement>(':scope > .tampa');
  if (!tampa) return;
  const definir = gsap.quickSetter(tampa, 'scaleY');
  const perfil = gsap.parseEase('power2.inOut');
  const aplicar = (p: number) => definir(1 - perfil(gsap.utils.clamp(0, 1, (p - 0.3) / 0.62)));
  ScrollTrigger.create({
    trigger: alvo,
    start: 'top bottom',
    end: 'top top',
    invalidateOnRefresh: true,
    onRefresh: (st) => aplicar(st.progress),
    onUpdate: (st) => aplicar(st.progress),
  });
}

export { gsap, ScrollTrigger };
