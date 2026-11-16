# Modelo de site para restaurante — como montar um cliente

O site de demonstração é a **Casa Alecrim**, um restaurante fictício. Para um cliente de verdade,
quase tudo se troca em **um arquivo**: `src/config/restaurante.ts`.

## Mostrar para o cliente

- Só o visual: `npm install` e depois `npm run dev`, que abre em http://localhost:5185 (ou outra porta:
  `npx vite --port 5187`). Reserva e pedido não gravam nesse modo (as funções de `api/` não rodam).
- Site + reserva e pedido de verdade: `npx vercel@latest dev --local --listen 3000` (abre em
  `http://localhost:3000`). Roda tudo no computador, sem login e sem criar projeto na Vercel. Precisa do
  arquivo `.env` preenchido (veja abaixo). No Windows, ligue antes o Modo de desenvolvedor
  (Configurações > Sistema > Para desenvolvedores), senão a CLI da Vercel falha com `EPERM ... symlink`.
- Os temas de cor se escolhem pelo link:
  - `?tema=noite`: abertura escura, cinematográfica (padrão);
  - `?tema=papel`: abertura clara, papel creme;
  - `?tema=mata`: tons de verde.
- Para mandar um link ao cliente, publique (veja "Publicar" abaixo) e envie as três versões.
- Idioma: `?lang=pt` ou `?lang=en` no link. Sem isso, vale a última escolha do visitante e depois
  o idioma do navegador. Também dá para trocar no rodapé do menu.

## Demonstração x cliente de verdade

`demo` na configuração controla o que só existe no site de demonstração:

- `demo.ativo: true` mostra a faixa "Isto é uma demonstração com dados fictícios" no topo, com o botão
  "Quero um assim pro meu …" (abre o WhatsApp do Pedro) e o link "Voltar ao portfólio". Também pede
  para o Google não indexar o site.
- **Para um cliente de verdade: `demo.ativo: false`.** A faixa some e o site pode ser indexado.

Variáveis de ambiente: copie `.env.example` para `.env` (é o arquivo que o `vercel dev` e o Vite leem;
`.env.local` o `vercel dev` não lê). Na Vercel, em Settings > Environment Variables. Nenhum valor real
vai para o git (o `.gitignore` cobre `.env` e `.env.*`).

| Variável | Para quê |
|---|---|
| `VITE_WHATSAPP_PEDRO` | Número do Pedro (só dígitos, com DDI e DDD) para o botão da faixa. Sem ela, o botão não aparece. Aparece no JavaScript do site (é um link `wa.me`). |
| `VITE_PORTFOLIO_URL` | Endereço do portfólio, para "Voltar ao portfólio". Padrão: `https://pedro-xavier.vercel.app`. |
| `DATABASE_URL` | Connection string do papel `restaurante_app` no banco de demos. Só no servidor. |
| `IP_HASH_SECRET` | Segredo (32+ caracteres) do hash dos IPs. Só no servidor. |
| `CRON_SECRET` | Chave da limpeza diária (32+ caracteres). A Vercel manda no agendamento. Só no servidor. |

## Reserva e pedido para retirada (`api/`)

- `api/reservas.ts` e `api/pedidos.ts` gravam no banco; `api/limpeza.ts` apaga tudo com mais de 1 h
  (agendada em `vercel.json`, todo dia às 7h UTC, e só roda com `demo.ativo: true`). Na demonstração,
  cada gravação também apaga antes o que passou de 24 h. Com as duas, nada fica mais de ~24 h (um pouco
  mais se o agendamento da Vercel atrasar dentro da hora).
- Tudo é validado no servidor. O preço do pedido sai sempre da configuração: o navegador manda só o id
  do prato e a quantidade. Pedido acima de R$ 5.000 é recusado com mensagem clara (mesmo teto do banco).
- Limites em `src/lib/limites.ts`: por IP (6 envios em 10 min, 20 em 24 h; IPv6 conta por bloco /56),
  teto do banco inteiro (2.000 linhas nas últimas 24 h), tamanho dos campos (em caracteres de verdade,
  como o banco conta) e do pedido. O IP é gravado só como hash (HMAC com `IP_HASH_SECRET`).
- Erros inesperados vão para o log só com o código (nunca com nome, telefone ou hash).
- `banco.tranca` na configuração: número único deste site no banco. Outro demo no mesmo banco usa outro.
- Campo escondido "site" contra robôs: se vier preenchido, a resposta finge sucesso e nada é gravado.
- Banco: o script está em `db/schema.sql` (schema, tabelas e o papel com permissão mínima).
- **Cliente de verdade:** use um banco próprio do cliente (nunca o de demos) e tire o agendamento da
  limpeza do `vercel.json` (com `demo.ativo: false` ela já não apaga nada).

## Idiomas

- `idiomas: ['pt', 'en']` liga o inglês; `['pt']` deixa o site só em português (sem botão de idioma).
- Cada texto da configuração pode ser uma string (igual nos dois idiomas) ou `{ pt: '...', en: '...' }`.
  O inglês é opcional: se faltar, aparece o português.
- Botões, dias da semana e rótulos fixos ficam em `src/lib/textos.ts`.

## O que pedir ao cliente

1. Nome do restaurante e as **duas palavras da abertura** (ex.: "Casa" e "Alecrim").
2. **Uma frase** dizendo o que o lugar é.
3. Endereço, WhatsApp, Instagram e nota de avaliação (Google ou Tripadvisor), se tiver.
4. **Horário de cada dia** da semana.
5. **Cardápio**: categorias, pratos, descrições curtas e preços.
6. **Fotos e vídeo** (a parte mais importante, veja abaixo).
7. Quais seções ele quer: a casa (ambientes), o dia (relógio), visite, reserva, quadro de giz, selo pet.
8. Cores da marca, se tiver. Senão, escolhe um dos três temas.

## Fotos e vídeo (`public/midia/`)

Troque os arquivos mantendo os nomes, ou mude o caminho na configuração.
Fotos em JPG, até 1400 px no lado maior (pratos: 1000×1000), até ~300 KB cada. Vídeos em 720p, H.264,
sem áudio, até ~1,6 MB. Para reduzir arquivos do cliente com o ffmpeg:

```bash
# foto (troque 1400 por 1000 nos pratos)
ffmpeg -i original.jpg -vf "scale='if(gt(iw,ih),min(1400,iw),-2)':'if(gt(iw,ih),-2,min(1400,ih))':flags=lanczos" -q:v 3 public/midia/nome.jpg
# vídeo
ffmpeg -i original.mp4 -an -vf "scale=1280:-2:flags=lanczos,fps=30" -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf 31 -movflags +faststart public/midia/hero.mp4
```

Os vídeos só baixam quando a cena deles aparece (e nunca com "reduzir movimento").

| Arquivo | O que mostra | Formato |
|---|---|---|
| `hero.mp4` + `hero-poster.jpg` | Vídeo da 1ª cena da abertura (cozinha, fogo) e o primeiro quadro dele | Horizontal 16:9, 10–20 s, sem som, 720p, até ~1,6 MB |
| `cena-2.mp4` + `cena-2.jpg`, `cena-3.mp4` + `cena-3.jpg` | Vídeos das cenas 2 e 3 e o quadro de espera de cada um. Sem vídeo, tire a linha `video` da cena e ela mostra só a foto | Igual ao `hero.mp4` |
| `prato-*.jpg` (12) | Um prato por tela do cardápio. Fica num círculo: prato **centralizado**, visto de cima ou a 45° | Quadrada, 1000×1000 |
| `casa-salao-1..4`, `casa-varanda-1..4`, `casa-padaria-1..4` | Quatro fotos por ambiente (espaço, detalhe, comida, gente) | Formatos variados |
| `dia-almoco`, `dia-cafe`, `dia-jantar`, `dia-sobremesa` | Os momentos do relógio | Horizontal 5:4 |
| `visite.jpg` | Fachada ou entrada | Horizontal 3:2 |
| `reserva.jpg` | Mesa posta ou salão | Vertical ou quadrada |

O demonstrativo usa fotos do Unsplash e vídeos do Pixabay, com licença de uso comercial livre (origem de cada arquivo em
`public/midia/CREDITOS.md`). Para um cliente, o ideal são as fotos do próprio restaurante.

Para buscar outras: crie `.env.local` com `UNSPLASH_ACCESS_KEY=` e `PIXABAY_API_KEY=` (fica fora do git) e use
`node ferramentas/imagens.mjs` (`foto`, `video`, `baixar-foto`, `baixar-video`). Ele registra a origem em `origem.json`.

## Seções e cores

- `secoes` na configuração liga e desliga cada parte. O menu e as sobreposições se ajustam sozinhos.
- `tema` escolhe o tema padrão. Para cores próprias do cliente, use `cores`, por exemplo:
  `cores: { '--fundo-abertura': '#101820', '--fundo-casa': '#2b3a2f' }`.
  As variáveis disponíveis estão no fim de `src/estilo.css`, no bloco "TEMAS".
  Cada seção tem `--fundo-*`, `--texto-*` e `--suave-*`.
  **Confira o contraste**: texto com pelo menos 4,5:1 sobre o fundo.
- Ícone da marca (`marca.icone`): `casa`, `folha` ou `xicara`. Para um logo próprio, acrescente um ícone em
  `src/components/Icone.tsx`.

## Cardápio

- `cardapio.partes`: os botões (ex.: Cozinha, Café, Bar).
- `cardapio.categorias`: cada categoria vira uma tela do cardápio, com uma foto no círculo.
- `cardapio.telas` (opcional): junta categorias pequenas numa tela só, por exemplo
  `{ nome: 'Peixes e carnes', categorias: ['Peixes', 'Carnes'] }` (as categorias pelo nome em português).
- Cada prato tem um `id` único (letras minúsculas, números e hífen), usado no pedido para retirada.
- Até **8 itens por tela** cabem bem no celular. Acima disso, divida em duas telas.
- Com `quadroDeGiz: true`, a **primeira** tela aparece escrita a giz.

## Publicar

- `npm run build` gera a pasta `dist/`, que funciona em qualquer hospedagem de site estático
  (Vercel, Netlify, Cloudflare Pages).
- O título e a descrição para o Google e para o link no WhatsApp saem da configuração (`marca.nome` e `descricao`).

## Antes de entregar

- [ ] Fotos e vídeos do cliente no lugar dos do demonstrativo (ou mantenha os do Unsplash/Pixabay).
- [ ] Tirar "Fotos: Unsplash · Vídeos: Pixabay" do `rodape.aviso` se as fotos forem todas do cliente.
- [ ] WhatsApp, Instagram, endereço e horários reais (os da demonstração são fictícios).
- [ ] Texto do `rodape.aviso` (CNPJ, por exemplo) no lugar de "Restaurante fictício".
- [ ] Testar no celular: as 12 telas do cardápio cabem e a reserva abre o WhatsApp certo.
