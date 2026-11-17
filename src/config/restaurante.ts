/**
 * ============================================================================
 *  CONFIGURAÇÃO DO RESTAURANTE — o único arquivo a editar para um cliente novo.
 * ============================================================================
 * Restaurante de DEMONSTRAÇÃO: "Casa Alecrim" é fictício (nome, endereço, telefone,
 * cardápio e textos inventados). Veja COMO-USAR.md para montar um cliente de verdade.
 *
 * Textos: uma string vale para os dois idiomas; { pt: '...', en: '...' } traduz.
 * O inglês é opcional. Para um site só em português, use idiomas: ['pt'].
 *
 * Fotos e vídeo ficam em public/midia/. Para trocar, substitua o arquivo (mesmo nome)
 * ou aponte o caminho para o arquivo novo aqui.
 */
import type { Config } from './tipos';

const M = '/midia/';

export const config: Config = {
  idiomas: ['pt', 'en'],

  tema: 'noite',

  demo: {
    ativo: true,
    negocio: { pt: 'restaurante', en: 'restaurant' },
    voltar: { pt: '/demos/restaurantes/', en: '/en/demos/restaurants/' },
  },

  marca: {
    nome: 'Casa Alecrim',
    palavra1: 'Casa',
    palavra2: 'Alecrim',
    icone: 'folha',
  },
  descricao: {
    pt: 'Bistrô de serra com cozinha de fogo baixo, horta no quintal e mesa farta, de quarta a domingo.',
    en: 'A mountain bistro with slow-fire cooking, a kitchen garden out back and generous tables, Wednesday to Sunday.',
  },

  local: {
    endereco: ['Rua das Hortênsias, 120 · Bairro do Lago', 'Serra Verde · MG'],
    busca: 'Casa Alecrim Rua das Hortênsias 120 Serra Verde MG',
  },

  contato: {
    whatsapp: '5500000000000', // DEMONSTRAÇÃO: número fictício
    whatsappExibicao: '(00) 00000-0000',
    instagram: 'casaalecrim.demo',
  },

  horario: {
    fuso: 'America/Sao_Paulo',
    dias: [
      { abre: 12, fecha: 23 }, // domingo
      null, // segunda
      null, // terça
      { abre: 12, fecha: 23 }, // quarta
      { abre: 12, fecha: 23 }, // quinta
      { abre: 12, fecha: 23 }, // sexta
      { abre: 12, fecha: 23 }, // sábado
    ],
    resumo: { pt: 'Quarta a domingo, 12h às 23h', en: 'Wednesday to Sunday, noon to 11 pm' },
  },

  secoes: {
    casa: true,
    dia: true,
    visite: true,
    reserva: true,
    pedido: true,
    quadroDeGiz: true,
    seloPet: true,
  },

  preloader: { rotulo: { pt: 'Acendendo o forno', en: 'Firing up the oven' }, de: 24, ate: 220, unidade: '°C' },

  filme: {
    video: M + 'hero.mp4',
    poster: M + 'hero-poster.jpg',
    cenas: [
      {
        rotulo: { pt: 'A cozinha', en: 'The kitchen' },
        titulo: [
          { pt: 'Fogo baixo,', en: 'Low heat,' },
          { pt: 'tempo de sobra.', en: 'no hurry.' },
        ],
        texto: {
          pt: 'Panela no fogo alto, carnes na brasa e molhos que cozinham sem pressa.',
          en: 'Pans over high flame, meat on the coals and sauces that simmer slowly.',
        },
        foto: {
          src: M + 'hero-poster.jpg',
          alt: { pt: 'Cozinheiro salteando na frigideira com chamas altas', en: 'Cook tossing vegetables in a pan over high flames' },
        },
      },
      {
        rotulo: { pt: 'O forno', en: 'The oven' },
        titulo: [
          { pt: 'Forno a lenha,', en: 'Wood-fired oven,' },
          { pt: 'aceso desde cedo.', en: 'lit since dawn.' },
        ],
        texto: {
          pt: 'Pães de fermentação natural e pizzas de massa longa, assados na lenha todos os dias.',
          en: 'Sourdough bread and long-fermented pizzas, baked over wood every day.',
        },
        foto: { src: M + 'cena-2.jpg', alt: { pt: 'Pizza assando no forno a lenha', en: 'Pizza baking in a wood-fired oven' } },
        video: M + 'cena-2.mp4',
      },
      {
        rotulo: { pt: 'A mesa', en: 'The table' },
        titulo: [
          { pt: 'Luz baixa,', en: 'Soft light,' },
          { pt: 'mesa farta.', en: 'a generous table.' },
        ],
        texto: {
          pt: 'Um salão de madeira para almoços longos, jantares a dois e mesas de família.',
          en: 'A wooden dining room for long lunches, dinners for two and family tables.',
        },
        foto: {
          src: M + 'cena-3.jpg',
          alt: { pt: 'Vinho tinto sendo servido na taça, à luz baixa', en: 'Red wine being poured into a glass in soft light' },
        },
        video: M + 'cena-3.mp4',
      },
    ],
  },

  cardapio: {
    partes: [
      { id: 'cozinha', nome: { pt: 'Cozinha', en: 'Kitchen' } },
      { id: 'cafe', nome: { pt: 'Café e padaria', en: 'Café & bakery' } },
      { id: 'bar', nome: 'Bar' },
    ],
    categorias: [
      {
        nome: { pt: 'Sugestões do chef', en: "Chef's specials" },
        parte: 'cozinha',
        foto: { src: M + 'prato-sugestoes.jpg', alt: { pt: 'Prato autoral do chef, visto de cima', en: "The chef's signature dish, seen from above" } },
        itens: [
          { id: 'truta-defumada', nome: { pt: 'Truta defumada', en: 'Smoked trout' }, descricao: { pt: 'Defumada na casa, com purê de mandioquinha e manteiga de ervas', en: 'Smoked in house, with arracacha purée and herb butter' }, preco: 78 },
          { id: 'joelho-de-porco', nome: { pt: 'Joelho de porco assado', en: 'Roast pork knuckle' }, descricao: { pt: 'Seis horas no forno, chucrute e mostarda escura', en: 'Six hours in the oven, sauerkraut and dark mustard' }, preco: 84 },
          { id: 'risoto-cogumelos', nome: { pt: 'Risoto de cogumelos da serra', en: 'Mountain mushroom risotto' }, descricao: { pt: 'Parmesão curado e azeite de trufas', en: 'Aged parmesan and truffle oil' }, preco: 72 },
          { id: 'costela-fogo-de-chao', nome: { pt: 'Costela no fogo de chão', en: 'Fire-pit beef ribs' }, descricao: { pt: 'Doze horas na brasa, farofa de banana e vinagrete', en: 'Twelve hours over the coals, banana farofa and vinaigrette' }, preco: 89 },
        ],
      },
      {
        nome: { pt: 'Entradas', en: 'Starters' },
        parte: 'cozinha',
        foto: { src: M + 'prato-entradas.jpg', alt: { pt: 'Bruschettas de tomate e manjericão', en: 'Tomato and basil bruschetta' } },
        itens: [
          { id: 'pao-fermentacao', nome: { pt: 'Pão de fermentação natural', en: 'Sourdough bread' }, descricao: { pt: 'Manteiga de garrafa e flor de sal', en: 'Clarified butter and sea salt flakes' }, preco: 24 },
          { id: 'bolinho-aipim', nome: { pt: 'Bolinho de aipim com carne seca', en: 'Cassava fritters with dried beef' }, descricao: { pt: 'Seis unidades', en: 'Six pieces' }, preco: 36 },
          { id: 'burrata', nome: { pt: 'Burrata com tomates assados', en: 'Burrata with roasted tomatoes' }, descricao: { pt: 'Pesto de manjericão da horta', en: 'Garden basil pesto' }, preco: 52 },
          { id: 'caldo-verde', nome: { pt: 'Caldo verde da casa', en: 'House kale and potato soup' }, preco: 28 },
          { id: 'salada-horta', nome: { pt: 'Salada da horta', en: 'Garden salad' }, descricao: { pt: 'Folhas do dia, flores e vinagrete de mel', en: "Today's greens, edible flowers and honey vinaigrette" }, preco: 32 },
        ],
      },
      {
        nome: { pt: 'Peixes', en: 'Fish' },
        parte: 'cozinha',
        foto: { src: M + 'prato-peixes.jpg', alt: { pt: 'Peixe assado inteiro com batatas e salada', en: 'Whole roast fish with potatoes and salad' } },
        itens: [
          { id: 'peixe-do-dia', nome: { pt: 'Peixe do dia na brasa', en: 'Catch of the day on the grill' }, descricao: { pt: 'Legumes tostados e molho de limão', en: 'Charred vegetables and lemon sauce' }, preco: 79 },
          { id: 'camaroes-alho', nome: { pt: 'Camarões ao alho', en: 'Garlic prawns' }, descricao: { pt: 'Arroz de coco e limão-siciliano', en: 'Coconut rice and lemon' }, preco: 92 },
          { id: 'salmao-castanhas', nome: { pt: 'Salmão em crosta de castanhas', en: 'Nut-crusted salmon' }, descricao: { pt: 'Purê de abóbora assada', en: 'Roast pumpkin purée' }, preco: 86 },
        ],
      },
      {
        nome: { pt: 'Carnes', en: 'Meat' },
        parte: 'cozinha',
        foto: { src: M + 'prato-carnes.jpg', alt: { pt: 'Bife grelhado com aspargos e limão', en: 'Grilled steak with asparagus and lemon' } },
        itens: [
          { id: 'bife-ancho', nome: { pt: 'Bife ancho na grelha', en: 'Grilled rib-eye' }, descricao: { pt: 'Batatas rústicas e chimichurri', en: 'Rustic potatoes and chimichurri' }, preco: 98 },
          { id: 'galinha-caipira', nome: { pt: 'Galinha caipira', en: 'Free-range chicken' }, descricao: { pt: 'Quiabo, angu e couve', en: 'Okra, cornmeal porridge and collard greens' }, preco: 68 },
          { id: 'file-vinho', nome: { pt: 'Filé ao vinho tinto', en: 'Beef tenderloin in red wine' }, descricao: { pt: 'Purê trufado', en: 'Truffled mash' }, preco: 94 },
          { id: 'cordeiro-alecrim', nome: { pt: 'Cordeiro com alecrim', en: 'Rosemary lamb' }, descricao: { pt: 'Assado lentamente, batatas ao murro', en: 'Slow-roasted, with smashed potatoes' }, preco: 112 },
        ],
      },
      {
        nome: { pt: 'Massas', en: 'Pasta' },
        parte: 'cozinha',
        foto: { src: M + 'prato-massas.jpg', alt: { pt: 'Penne ao molho de tomate com ervas', en: 'Penne in tomato sauce with herbs' } },
        itens: [
          { id: 'talharim-salvia', nome: { pt: 'Talharim na manteiga de sálvia', en: 'Tagliatelle in sage butter' }, descricao: { pt: 'Massa feita na casa', en: 'Made in house' }, preco: 58 },
          { id: 'nhoque-sugo', nome: { pt: 'Nhoque ao sugo', en: 'Gnocchi in tomato sauce' }, descricao: { pt: 'Tomates assados e manjericão', en: 'Roasted tomatoes and basil' }, preco: 54 },
          { id: 'ravioli-queijo', nome: { pt: 'Ravioli de queijo da serra', en: 'Mountain cheese ravioli' }, descricao: { pt: 'Manteiga noisette e nozes', en: 'Brown butter and walnuts' }, preco: 64 },
        ],
      },
      {
        nome: { pt: 'Da horta', en: 'From the garden' },
        parte: 'cozinha',
        foto: { src: M + 'prato-horta.jpg', alt: { pt: 'Salada colorida da horta', en: 'Colorful garden salad' } },
        itens: [
          { id: 'moqueca-banana', nome: { pt: 'Moqueca de banana-da-terra', en: 'Plantain moqueca' }, descricao: { pt: 'Arroz de coco e farofa de dendê', en: 'Coconut rice and palm oil farofa' }, preco: 62 },
          { id: 'escondidinho-abobora', nome: { pt: 'Escondidinho de abóbora', en: 'Pumpkin and cheese bake' }, descricao: { pt: 'Queijo da serra gratinado', en: 'Topped with mountain cheese' }, preco: 56 },
          { id: 'legumes-brasa', nome: { pt: 'Legumes da horta na brasa', en: 'Grilled garden vegetables' }, descricao: { pt: 'Coalhada, ervas e mel', en: 'Strained yogurt, herbs and honey' }, preco: 52 },
        ],
      },
      {
        nome: { pt: 'Sobremesas', en: 'Desserts' },
        parte: 'cozinha',
        foto: { src: M + 'prato-sobremesas.jpg', alt: { pt: 'Petit gâteau com calda de chocolate', en: 'Chocolate lava cake with chocolate sauce' } },
        itens: [
          { id: 'pudim', nome: { pt: 'Pudim de doce de leite', en: 'Dulce de leche flan' }, preco: 22 },
          { id: 'torta-maca', nome: { pt: 'Torta de maçã', en: 'Apple pie' }, descricao: { pt: 'Sorvete de canela', en: 'Cinnamon ice cream' }, preco: 28 },
          { id: 'goiabada-queijo', nome: { pt: 'Goiabada com queijo da serra', en: 'Guava paste with mountain cheese' }, preco: 24 },
          { id: 'petit-gateau', nome: 'Petit gâteau 70%', descricao: { pt: 'Chocolate amargo e sorvete de creme', en: 'Dark chocolate and vanilla ice cream' }, preco: 32 },
          { id: 'sorvete', nome: { pt: 'Sorvete artesanal', en: 'Artisan ice cream' }, descricao: { pt: 'Duas bolas, sabores do dia', en: 'Two scoops, flavors of the day' }, preco: 18 },
        ],
      },
      {
        nome: { pt: 'Cafés', en: 'Coffee' },
        parte: 'cafe',
        foto: { src: M + 'prato-cafes.jpg', alt: { pt: 'Xícara de café com arte no leite', en: 'Cup of coffee with latte art' } },
        itens: [
          { id: 'espresso', nome: 'Espresso', preco: 8 },
          { id: 'coado', nome: { pt: 'Coado do dia', en: 'Pour-over of the day' }, descricao: { pt: 'Grão da região, método da semana', en: 'Local beans, brewing method of the week' }, preco: 12 },
          { id: 'cappuccino', nome: { pt: 'Cappuccino da casa', en: 'House cappuccino' }, preco: 16 },
          { id: 'cafe-com-leite', nome: { pt: 'Café com leite de fazenda', en: 'Coffee with farm milk' }, preco: 10 },
          { id: 'chocolate-quente', nome: { pt: 'Chocolate quente', en: 'Hot chocolate' }, preco: 18 },
        ],
      },
      {
        nome: { pt: 'Padaria', en: 'Bakery' },
        parte: 'cafe',
        foto: { src: M + 'prato-padaria.jpg', alt: { pt: 'Croissant na tábua de madeira', en: 'Croissant on a wooden board' } },
        itens: [
          { id: 'pao-de-queijo', nome: { pt: 'Pão de queijo', en: 'Cheese bread (pão de queijo)' }, descricao: { pt: 'Três unidades, saindo do forno', en: 'Three pieces, fresh from the oven' }, preco: 14 },
          { id: 'bolo-do-dia', nome: { pt: 'Bolo do dia', en: 'Cake of the day' }, descricao: { pt: 'Fatia', en: 'Slice' }, preco: 14 },
          { id: 'croissant', nome: { pt: 'Croissant de manteiga', en: 'Butter croissant' }, preco: 15 },
          { id: 'torrada-geleia', nome: { pt: 'Torrada com geleia da casa', en: 'Toast with house jam' }, preco: 16 },
          { id: 'quiche', nome: { pt: 'Quiche do dia', en: 'Quiche of the day' }, preco: 26 },
        ],
      },
      {
        nome: { pt: 'Sucos e chás', en: 'Juices & teas' },
        parte: 'bar',
        foto: { src: M + 'prato-sucos.jpg', alt: { pt: 'Chá gelado com limão', en: 'Iced tea with lemon' } },
        itens: [
          { id: 'suco-laranja', nome: { pt: 'Suco de laranja', en: 'Orange juice' }, preco: 14 },
          { id: 'limonada-alecrim', nome: { pt: 'Limonada de alecrim', en: 'Rosemary lemonade' }, preco: 16 },
          { id: 'suco-verde', nome: { pt: 'Suco verde da horta', en: 'Garden green juice' }, preco: 18 },
          { id: 'cha-ervas', nome: { pt: 'Chá de ervas frescas', en: 'Fresh herb tea' }, descricao: { pt: 'Colhidas na hora', en: 'Picked to order' }, preco: 12 },
        ],
      },
      {
        nome: { pt: 'Vinhos', en: 'Wine' },
        parte: 'bar',
        foto: { src: M + 'prato-vinhos.jpg', alt: { pt: 'Garrafa e taça de vinho tinto', en: 'Bottle and glass of red wine' } },
        itens: [
          { id: 'taca-tinto', nome: { pt: 'Taça de tinto da casa', en: 'Glass of house red' }, preco: 32 },
          { id: 'taca-branco', nome: { pt: 'Taça de branco da casa', en: 'Glass of house white' }, preco: 32 },
          { id: 'espumante', nome: { pt: 'Espumante nacional', en: 'Brazilian sparkling wine' }, descricao: { pt: 'Garrafa', en: 'Bottle' }, preco: 140 },
          { id: 'garrafas-selecao', nome: { pt: 'Garrafas da seleção', en: 'Bottles from our list' }, preco: null },
        ],
      },
      {
        nome: 'Drinks',
        parte: 'bar',
        foto: { src: M + 'prato-drinks.jpg', alt: { pt: 'Drink finalizado com um ramo de alecrim', en: 'Cocktail garnished with a rosemary sprig' } },
        itens: [
          { id: 'caipirinha', nome: { pt: 'Caipirinha de cachaça artesanal', en: 'Caipirinha with craft cachaça' }, preco: 28 },
          { id: 'gin-tonica', nome: { pt: 'Gin tônica de alecrim', en: 'Rosemary gin and tonic' }, preco: 36 },
          { id: 'negroni', nome: 'Negroni', preco: 38 },
          { id: 'cerveja', nome: { pt: 'Cerveja artesanal da região', en: 'Local craft beer' }, preco: 26 },
        ],
      },
    ],
    nota: { pt: 'Preços em reais · sugestões do chef no quadro', en: "Prices in Brazilian reais · chef's specials on the board" },
  },

  casa: {
    ambientes: [
      {
        rotulo: { pt: 'Ambiente 01 — o salão', en: 'Space 01 — the dining room' },
        nome: [
          { pt: 'O salão', en: 'The wooden' },
          { pt: 'de madeira', en: 'dining room' },
        ],
        ficha: { pt: 'Lustres · mesas de família · lareira no inverno', en: 'Chandeliers · family tables · fireplace in winter' },
        frase: { pt: 'Para almoços que viram tarde inteira.', en: 'For lunches that last all afternoon.' },
        fotos: [
          { src: M + 'casa-salao-1.jpg', alt: { pt: 'Salão com luminárias acesas', en: 'Dining room with the lights on' }, legenda: { pt: 'O salão, ao meio-dia', en: 'The dining room at noon' } },
          { src: M + 'casa-salao-2.jpg', alt: { pt: 'Mesa posta com talheres dourados', en: 'Table set with gold cutlery' }, legenda: { pt: 'Mesa posta', en: 'Table set' } },
          { src: M + 'casa-salao-3.jpg', alt: { pt: 'Molho sendo servido sobre o prato', en: 'Sauce being poured over a dish' }, legenda: { pt: 'Da cozinha', en: 'From the kitchen' } },
          { src: M + 'casa-salao-4.jpg', alt: { pt: 'Salão à meia-luz', en: 'Dining room in dim light' }, legenda: { pt: 'À noite', en: 'At night' } },
        ],
      },
      {
        rotulo: { pt: 'Ambiente 02 — a varanda', en: 'Space 02 — the porch' },
        nome: [
          { pt: 'A varanda', en: 'The garden' },
          { pt: 'do jardim', en: 'porch' },
        ],
        ficha: { pt: 'Ar livre · pet friendly · vista para a serra', en: 'Open air · pet friendly · mountain view' },
        frase: { pt: 'Seu cachorro também é convidado.', en: 'Your dog is invited too.' },
        fotos: [
          { src: M + 'casa-varanda-1.jpg', alt: { pt: 'Varanda com guarda-sóis entre as árvores', en: 'Porch with umbrellas among the trees' }, legenda: { pt: 'A varanda', en: 'The porch' } },
          { src: M + 'casa-varanda-2.jpg', alt: { pt: 'Bebida gelada de laranja', en: 'Cold orange drink' }, legenda: { pt: 'Fim de tarde', en: 'Late afternoon' } },
          { src: M + 'casa-varanda-3.jpg', alt: { pt: 'Vasos de ervas', en: 'Pots of herbs' }, legenda: { pt: 'A horta', en: 'The kitchen garden' } },
          { src: M + 'casa-varanda-4.jpg', alt: { pt: 'Jardim florido', en: 'Garden in bloom' }, legenda: { pt: 'O jardim', en: 'The garden' } },
        ],
      },
      {
        rotulo: { pt: 'Ambiente 03 — a padaria', en: 'Space 03 — the bakery' },
        nome: [
          { pt: 'A padaria', en: 'The house' },
          { pt: 'da casa', en: 'bakery' },
        ],
        ficha: { pt: 'Fermentação natural · bolos · encomendas', en: 'Sourdough · cakes · orders' },
        frase: { pt: 'O cheiro de pão que chega na rua.', en: 'The smell of bread that reaches the street.' },
        fotos: [
          { src: M + 'casa-padaria-1.jpg', alt: { pt: 'Pães de fermentação natural na cesta', en: 'Sourdough loaves in a basket' }, legenda: { pt: 'Saindo do forno', en: 'Fresh from the oven' } },
          { src: M + 'casa-padaria-2.jpg', alt: { pt: 'Fatia de bolo com chá', en: 'Slice of cake with tea' }, legenda: { pt: 'Bolo do dia', en: 'Cake of the day' } },
          { src: M + 'casa-padaria-3.jpg', alt: { pt: 'Croissants na assadeira', en: 'Croissants on a baking tray' }, legenda: 'Croissants' },
          { src: M + 'casa-padaria-4.jpg', alt: { pt: 'Mãos sovando massa', en: 'Hands kneading dough' }, legenda: { pt: 'A massa', en: 'The dough' } },
        ],
      },
    ],
  },

  dia: {
    titulo: [
      { pt: 'De quarta a domingo,', en: 'Wednesday to Sunday,' },
      { pt: 'do almoço ao jantar.', en: 'lunch through dinner.' },
    ],
    texto: {
      pt: 'O dia na casa tem hora para tudo: o almoço demorado, o café da tarde e o jantar à luz baixa.',
      en: 'Every part of the day has its moment here: a long lunch, afternoon coffee and dinner in soft light.',
    },
    abre: 12,
    fecha: 23,
    momentos: [
      { em: 0.04, hora: { pt: '12h', en: 'Noon' }, nome: { pt: 'O almoço', en: 'Lunch' }, texto: { pt: 'Pão quente e as sugestões do chef.', en: "Warm bread and the chef's specials." }, foto: M + 'dia-almoco.jpg' },
      { em: 0.32, hora: { pt: '15h30', en: '3:30 pm' }, nome: { pt: 'Café da tarde', en: 'Afternoon coffee' }, texto: { pt: 'Coado do dia e bolo saindo do forno.', en: 'Pour-over of the day and cake fresh from the oven.' }, foto: M + 'dia-cafe.jpg' },
      { em: 0.62, hora: { pt: '19h', en: '7 pm' }, nome: { pt: 'O jantar', en: 'Dinner' }, texto: { pt: 'Luz baixa, brasa acesa, vinho da casa.', en: 'Soft light, glowing coals, house wine.' }, foto: M + 'dia-jantar.jpg' },
      { em: 0.88, hora: { pt: '22h', en: '10 pm' }, nome: { pt: 'Últimas mesas', en: 'Last tables' }, texto: { pt: 'Sobremesa e um último drink.', en: 'Dessert and one last drink.' }, foto: M + 'dia-sobremesa.jpg' },
    ],
  },

  visite: {
    titulo: [
      { pt: 'Aberto de quarta', en: 'Open Wednesday' },
      { pt: 'a domingo.', en: 'to Sunday.' },
    ],
    foto: { src: M + 'visite.jpg', alt: { pt: 'Fachada com toldos vermelhos ao anoitecer', en: 'Storefront with red awnings at dusk' } },
    info: [
      {
        rotulo: { pt: '(Na chegada)', en: '(On arrival)' },
        texto: { pt: 'Estacionamento com manobrista. Pets são bem-vindos na varanda.', en: 'Valet parking. Pets are welcome on the porch.' },
      },
      {
        rotulo: { pt: '(Encomendas)', en: '(Orders)' },
        texto: {
          pt: 'Pães de fermentação natural e bolos inteiros, com 24 horas de antecedência.',
          en: "Sourdough loaves and whole cakes, with 24 hours' notice.",
        },
        link: { texto: { pt: 'Fazer pedido para retirada', en: 'Order for pickup' }, href: '#pedido' },
      },
    ],
  },

  reserva: {
    titulo: [
      { pt: 'Guarde seu lugar', en: 'Save your seat' },
      { pt: 'à mesa.', en: 'at the table.' },
    ],
    foto: { src: M + 'reserva.jpg', alt: { pt: 'Mesa posta com velas e folhagens', en: 'Table set with candles and greenery' } },
    // h: horário de chegada no formato 24h "HH:MM" (o site mostra 12h30 em português e 12:30 em inglês)
    horarios: [
      { h: '12:30', frase: { pt: 'Almoço com as sugestões do chef.', en: "Lunch with the chef's specials." } },
      { h: '15:30', frase: { pt: 'Café da tarde, bolo e pão de queijo quente.', en: 'Afternoon coffee, cake and warm cheese bread.' } },
      { h: '19:30', frase: { pt: 'Jantar à luz baixa, com vinho da casa.', en: 'Dinner in soft light, with house wine.' } },
      { h: '21:30', frase: { pt: 'A última mesa: sobremesa e um drink.', en: 'The last table: dessert and a drink.' } },
    ],
    pessoas: [2, 4, 6, 8],
    extra: { pt: 'É uma comemoração (avisamos a cozinha)', en: "It's a celebration (we'll tell the kitchen)" },
  },

  pedido: {
    preparoMin: 30,
  },

  // Número único deste site no banco (veja tipos.ts). Outro demo no mesmo banco usa outro número.
  banco: {
    tranca: 7_340_001,
  },

  rodape: {
    miniatura: M + 'hero-poster.jpg',
    aviso: {
      pt: 'Restaurante fictício · site de demonstração · Fotos: Unsplash · Vídeos: Pixabay',
      en: 'Fictional restaurant · demo site · Photos: Unsplash · Videos: Pixabay',
    },
  },
};
