import { useEffect, useRef, useState, type FormEvent } from 'react';
import { config } from '../config/restaurante';
import { fusoHorario } from '../data/cardapio';
import { emReais, enviar, mensagemDeErro } from '../lib/api';
import { carrinho, pratos, quantidadeDe, totalDe, useCarrinho } from '../lib/carrinho';
import { idioma } from '../lib/idioma';
import { rolarPara, topoNoDocumento, travarScroll } from '../lib/movimento';
import { ui } from '../lib/textos';
import { AvisoDemo, CampoRobo, NomeTelefone } from './Campos';

type Feito = { codigo: string; total_centavos: number; pronto_em: string };

/** "hoje", "amanhã" ou o dia da semana, e a hora, de um instante no fuso do restaurante. */
function quandoRetirar(iso: string) {
  const data = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: fusoHorario }).format(d);
  const pronto = new Date(iso);
  const hoje = new Date();
  const amanha = new Date(hoje.getTime() + 86_400_000);
  const quando =
    data(pronto) === data(hoje)
      ? ui.pedido.hoje
      : data(pronto) === data(amanha)
        ? ui.pedido.amanha
        : new Intl.DateTimeFormat(ui.locale, { timeZone: fusoHorario, weekday: 'long' }).format(pronto);
  const hora = new Intl.DateTimeFormat(ui.locale, { timeZone: fusoHorario, hour: 'numeric', minute: '2-digit' }).format(pronto);
  return ui.pedido.retire(quando, hora);
}

/**
 * Pedido para retirada: barra fixa embaixo quando há algo no pedido, e a janela do pedido.
 * Qualquer link para #pedido (menu, "Encomendas") abre a janela.
 */
export function Pedido() {
  const itens = useCarrinho();
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const clique = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (!(e.target as Element | null)?.closest('a[href="#pedido"]')) return;
      e.preventDefault();
      setAberto(true);
    };
    // fase de captura: chega antes do tratamento geral de âncoras
    document.addEventListener('click', clique, true);
    if (location.hash === '#pedido') setAberto(true);
    return () => document.removeEventListener('click', clique, true);
  }, []);

  const n = quantidadeDe(itens);
  return (
    <>
      {n > 0 && !aberto ? (
        <button type="button" className="sacola" onClick={() => setAberto(true)}>
          <span>{ui.pedido.itens(n)}</span>
          <span aria-hidden="true">·</span>
          <span>{emReais(totalDe(itens))}</span>
          <span className="sacola__ver">{ui.pedido.verPedido} →</span>
        </button>
      ) : null}
      {aberto ? <JanelaPedido onFechar={() => setAberto(false)} /> : null}
    </>
  );
}

function JanelaPedido({ onFechar }: { onFechar: () => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  const itens = useCarrinho();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [feito, setFeito] = useState<Feito | null>(null);
  const contato = useRef({ nome: '', telefone: '' });

  useEffect(() => {
    janela.current?.showModal();
    travarScroll(true);
    return () => travarScroll(false);
  }, []);

  const fechar = () => janela.current?.close();
  const verCardapio = () => {
    fechar();
    const alvo = document.getElementById('cardapio');
    if (alvo) rolarPara(topoNoDocumento(alvo));
  };

  async function pedir(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    contato.current = { nome: String(form.get('nome') ?? ''), telefone: String(form.get('telefone') ?? '') };
    setErro('');
    setEnviando(true);
    // Só id e quantidade: o preço quem calcula é o servidor.
    const r = await enviar<Feito>('/api/pedidos', {
      ...contato.current,
      observacao: form.get('observacao'),
      site: form.get('site'),
      itens: Object.entries(itens).map(([id, qtd]) => ({ id, qtd })),
      idioma,
    });
    setEnviando(false);
    if (r.ok) {
      setFeito(r.dados);
      carrinho.limpar();
    } else setErro(mensagemDeErro(r));
  }

  const lista = Object.entries(itens);
  return (
    <dialog
      ref={janela}
      className="janela"
      aria-labelledby="pedido-titulo"
      data-lenis-prevent
      onClose={() => {
        if (location.hash === '#pedido') history.replaceState(null, '', location.pathname + location.search);
        onFechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) fechar();
      }}
    >
      <div className="janela__dentro">
        <div className="janela__topo">
          <h2 id="pedido-titulo" className="janela__titulo">
            {feito ? ui.pedido.feito : ui.pedido.titulo}
          </h2>
          <button type="button" className="janela__fechar" onClick={fechar} aria-label={ui.fechar}>
            ×
          </button>
        </div>

        {feito ? (
          <div className="feito" role="status">
            <p className="feito__codigo">{ui.reservaCodigo(feito.codigo)}</p>
            <p>{quandoRetirar(feito.pronto_em)}</p>
            <p>
              {ui.pedido.total}: {emReais(feito.total_centavos)}
            </p>
            {config.demo.ativo ? <AvisoDemo /> : null}
            <button type="button" className="sublinha feito__outra" onClick={verCardapio}>
              {ui.pedido.novo}
            </button>
          </div>
        ) : lista.length === 0 ? (
          <div className="janela__vazio">
            <p>{ui.pedido.vazio}</p>
            <button type="button" className="sublinha" onClick={verCardapio}>
              {ui.pedido.verCardapio}
            </button>
          </div>
        ) : (
          <form className="janela__form" onSubmit={pedir} aria-busy={enviando}>
            <ul className="janela__itens">
              {lista.map(([id, qtd]) => {
                const prato = pratos.get(id)!;
                return (
                  <li key={id}>
                    <span className="janela__prato">{prato.nome}</span>
                    <span className="janela__qtd">
                      <button type="button" onClick={() => carrinho.tirar(id)} aria-label={ui.pedido.menos(prato.nome)}>
                        −
                      </button>
                      <output aria-live="polite">{qtd}</output>
                      <button type="button" onClick={() => carrinho.adicionar(id)} aria-label={ui.pedido.mais(prato.nome)}>
                        +
                      </button>
                    </span>
                    <span className="janela__preco">{emReais(prato.centavos * qtd)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="janela__total">
              <span>{ui.pedido.total}</span>
              <span>{emReais(totalDe(itens))}</span>
            </p>
            <NomeTelefone prefixo="pedido" {...contato.current} />
            <label className="campo">
              <span className="rotulo">{ui.pedido.observacao}</span>
              <textarea name="observacao" rows={2} maxLength={200} placeholder={ui.pedido.observacaoExemplo} />
            </label>
            <CampoRobo />
            {config.demo.ativo ? <AvisoDemo /> : null}
            <p className="erro-envio" role="alert">
              {erro}
            </p>
            <button type="submit" className="janela__enviar" disabled={enviando}>
              {enviando ? ui.enviando : ui.pedido.enviar(emReais(totalDe(itens)))}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
