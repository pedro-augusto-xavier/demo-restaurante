# Casa Alecrim

Site de demonstração para restaurante, com cardápio, reserva de mesa e pedido para retirada.
O restaurante e os dados são fictícios.

**No ar:** https://demo-restaurante-beta.vercel.app

## O que tem

- Cardápio por categorias, em português e inglês, com três temas de cor
- Reserva de mesa e pedido para retirada gravados em PostgreSQL
- Validação no servidor: o preço do pedido sai da configuração, nunca do navegador
- Limite de envios por IP, com o IP guardado apenas como hash (HMAC)
- Campo oculto contra robôs e limpeza diária dos dados de teste
- Um arquivo de configuração (`src/config/restaurante.ts`) adapta o site a outro restaurante

## Tecnologias

React, TypeScript, Vite, GSAP, Vercel Functions e Neon (PostgreSQL).

## Como rodar

```bash
npm install
npm run dev
```

Assim roda só o visual. Para reserva e pedido funcionarem, copie `.env.example` para `.env`,
preencha, crie o banco com `db/schema.sql` e rode `npx vercel dev`.

Mais detalhes em [COMO-USAR.md](COMO-USAR.md).

## Créditos

Fotos do Unsplash e vídeos do Pixabay (`public/midia/CREDITOS.md`).
