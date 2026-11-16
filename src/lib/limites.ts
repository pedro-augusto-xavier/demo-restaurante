/**
 * Limites de segurança das gravações. Valem no servidor: o navegador não tem como mudá-los.
 * O banco também tem regras (CHECK) com os mesmos tetos, como segunda barreira.
 * O site (carrinho) lê os mesmos números só para não deixar passar do limite na tela.
 * Fica em src/ porque o vercel dev trata tudo em /api como função e não serve esses arquivos ao navegador.
 */
export const LIMITES = {
  /** Gravações (reservas + pedidos somados) por IP. */
  porIp10Min: 6,
  porIpDia: 20,
  /**
   * Teto do banco inteiro: reservas + pedidos criados nas últimas 24 h. Acima disso, recusa novos
   * envios até as linhas mais antigas saírem da janela de 24 h.
   */
  totalNoBanco: 2000,
  /** Corpo da requisição, em bytes. */
  corpoMax: 8_192,
  nomeMax: 60,
  observacaoMax: 200,
  /** Pedido: pratos diferentes e quantidade de cada prato. */
  itensMax: 15,
  qtdPorItemMax: 10,
  /** Total máximo de um pedido, em centavos (R$ 5.000). Igual ao CHECK do banco (db/schema.sql). */
  totalPedidoMaxCentavos: 500_000,
  /** Reserva: até quantos dias à frente, e antecedência mínima (minutos) para um horário de hoje. */
  diasAFrente: 14,
  antecedenciaMin: 30,
} as const;
