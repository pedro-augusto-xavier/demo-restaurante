/** Formato do arquivo de configuração de um restaurante (src/config/restaurante.ts). */

export type Tema = 'noite' | 'papel' | 'mata';

export type Idioma = 'pt' | 'en';

/**
 * Texto que aparece no site. Uma string vale para os dois idiomas;
 * `{ pt, en }` traduz. O inglês é opcional: sem ele, aparece o português.
 */
export type Texto = string | { pt: string; en?: string };

export interface Foto {
  /** Caminho em public/ (ex.: '/midia/prato-truta.jpg'). */
  src: string;
  /** Descrição para leitor de tela. */
  alt: Texto;
}

export interface Item {
  /** Identificador do prato, usado no pedido. Só letras minúsculas, números e hífen; único no cardápio. */
  id: string;
  nome: Texto;
  descricao?: Texto;
  /** Em reais. null = "Consulte" (não entra no pedido para retirada). */
  preco: number | null;
}

export interface Categoria {
  /** Nome em português; é por ele que `cardapio.telas` encontra a categoria. */
  nome: Texto;
  /** id de uma das `partes` do cardápio. */
  parte: string;
  foto: Foto;
  itens: Item[];
}

export interface Config {
  /** Idiomas do site. Com só ['pt'], o botão de idioma não aparece. */
  idiomas: Idioma[];

  /** Tema de cores padrão (o link pode trocar: ?tema=papel). */
  tema: Tema;
  /** Cores sob medida por cima do tema (opcional). Ex.: { '--fundo-abertura': '#101820' } */
  cores?: Record<string, string>;

  /**
   * Site de demonstração: mostra a faixa "isto é uma demonstração" no topo, pede para o Google não
   * indexar e liga a limpeza dos dados de teste (a cada envio, o que passou de 24 h; e uma vez por
   * dia, tudo com mais de 1 h). Para um cliente de verdade: `ativo: false`.
   */
  demo: {
    ativo: boolean;
    /** Completa o botão da faixa: "Quero um assim pro meu ___". */
    negocio: Texto;
    /** Página do nicho no portfólio (caminho), para o link "Voltar ao portfólio". */
    voltar: Texto;
  };

  marca: {
    nome: string;
    /** As duas palavras da abertura: a miniatura do vídeo fica entre elas. */
    palavra1: string;
    palavra2: string;
    /** Ícone em traço fino na pílula do menu e no preloader. */
    icone: 'casa' | 'folha' | 'xicara';
  };
  /** Uma frase: o que é o lugar. Vai na abertura e na descrição para o Google. */
  descricao: Texto;

  local: {
    endereco: [string, string];
    /** Texto buscado no Google Maps (normalmente nome + endereço). */
    busca: string;
  };

  contato: {
    /** Só números, com DDI e DDD: 5521999990000. */
    whatsapp: string;
    whatsappExibicao: string;
    instagram: string;
    avaliacao?: { nota: string; fonte: string; url: string };
  };

  horario: {
    fuso: string;
    /** Índice = dia da semana (0 = domingo). null = fechado. Horas inteiras. */
    dias: ({ abre: number; fecha: number } | null)[];
    /** Como escrever o horário em uma linha. */
    resumo: Texto;
  };

  /** Seções que aparecem. A abertura, o cardápio e o rodapé estão sempre. */
  secoes: {
    casa: boolean;
    dia: boolean;
    visite: boolean;
    reserva: boolean;
    /** Pedido para retirada: botão "+" nos pratos do cardápio e carrinho. */
    pedido: boolean;
    /** Primeira tela do cardápio desenhada como quadro de giz. */
    quadroDeGiz: boolean;
    /** Selo "pet friendly" desenhado à mão no segundo ambiente da casa. */
    seloPet: boolean;
  };

  preloader: { rotulo: Texto; de: number; ate: number; unidade: string };

  filme: {
    video: string;
    poster: string;
    /** A 1ª cena usa `filme.video`; as outras tocam `video` se houver (a `foto` vira o quadro de espera). */
    cenas: { rotulo: Texto; titulo: [Texto, Texto]; texto: Texto; foto: Foto; video?: string }[];
  };

  cardapio: {
    partes: { id: string; nome: Texto }[];
    categorias: Categoria[];
    /**
     * Telas do cardápio preso. Cada tela mostra uma ou mais categorias (pelos nomes em português).
     * Deixe vazio para uma tela por categoria.
     */
    telas?: { nome: Texto; categorias: string[] }[];
    nota: Texto;
  };

  casa: {
    ambientes: {
      rotulo: Texto;
      nome: [Texto, Texto];
      ficha: Texto;
      frase: Texto;
      /** Quatro fotos espalhadas, cada uma com legenda curta. */
      fotos: [Foto & { legenda: Texto }, Foto & { legenda: Texto }, Foto & { legenda: Texto }, Foto & { legenda: Texto }];
    }[];
  };

  dia: {
    titulo: [Texto, Texto];
    texto: Texto;
    /** O mostrador vai da abertura ao fechamento. `em` = posição no arco, de 0 a 1. */
    abre: number;
    fecha: number;
    momentos: { em: number; hora: Texto; nome: Texto; texto: Texto; foto: string }[];
  };

  visite: {
    titulo: [Texto, Texto];
    foto: Foto;
    /** `link.href`: endereço, âncora (#pedido) ou "whatsapp:mensagem" (abre o WhatsApp com a mensagem pronta). */
    info: { rotulo: Texto; texto: Texto; link?: { texto: Texto; href: Texto } }[];
  };

  reserva: {
    titulo: [Texto, Texto];
    foto: Foto;
    /** `h`: horário de chegada, 24h, "HH:MM". */
    horarios: { h: string; frase: Texto }[];
    pessoas: number[];
    /** Texto da caixinha extra (ex.: "É uma comemoração"). */
    extra: Texto;
  };

  pedido: {
    /** Minutos para o pedido ficar pronto depois de feito (com a casa aberta). */
    preparoMin: number;
  };

  banco: {
    /**
     * Número da tranca das gravações (pg_advisory_xact_lock): as gravações deste site passam uma de
     * cada vez. Tem de ser diferente em cada site que usa o mesmo banco (ex.: outro demo no projeto
     * Neon "demos"), senão um fica esperando o outro. Inteiro positivo.
     */
    tranca: number;
  };

  rodape: {
    miniatura: string;
    /** Linha pequena no pé da página (créditos, CNPJ etc.). */
    aviso: Texto;
  };
}
