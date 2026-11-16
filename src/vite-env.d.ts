/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Seu WhatsApp (DDI + DDD + número, só dígitos), para o botão "Quero um assim" da faixa de demonstração. */
  readonly VITE_WHATSAPP_PEDRO?: string;
  /** Endereço do portfólio, sem barra no final. Padrão: https://pedro-xavier.vercel.app */
  readonly VITE_PORTFOLIO_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
