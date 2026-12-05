// =====================================================================
//  CONFIGURAÇÃO DO BOT — muda tudo aqui
// =====================================================================

module.exports = {
  // Teu número pessoal (dono). Recebe os comprovativos e pode dar comandos.
  // 258 + número, sem "+" nem espaços.
  dono: "2588XXXXXXXX",

  // Prefixo dos comandos do dono (ex.: .menu, .ensinar)
  prefixo: ".",

  produto: {
    nome: "Noites Tranquilas — Plano de 7 Dias",
    preco: 350,
    precoAntigo: 900,
    moeda: "MT",
    // Nome da promoção. Deixa "" para não falar em promoção.
    promocao: "Oferta de Dezembro",
    linkPagina: "https://noites-tranquilas-brown.vercel.app/oferta",
    // Ficheiro enviado quando confirmas o pagamento com .entregar
    ficheiroEbook: "./entregavel/Noites-Tranquilas.pdf",
    garantiaDias: 7,
  },

  // Métodos de pagamento (troca pelos teus dados reais)
  pagamento: {
    mpesa: { numero: "84XXXXXXX", nome: "NOME DO TITULAR" },
    emola: { numero: "86XXXXXXX", nome: "NOME DO TITULAR" },
  },

  // Tempo "a escrever…" antes de cada mensagem (parece humano)
  digitarMs: { min: 900, max: 2200 },

  // Mensagens de seguimento a quem mostrou interesse e não pagou.
  // Minutos depois da ÚLTIMA mensagem da cliente. Máximo 3.
  seguimentoMinutos: [25, 180, 1320],

  // Quando TU escreves manualmente numa conversa, o bot cala-se nessa
  // conversa durante estes minutos (para não se meter no teu atendimento).
  pausaQuandoDonoFalaMin: 60,

  // IA (opcional) para responder a perguntas que o bot não conhece.
  // Usa a Groq (grátis para começar): cria a chave em console.groq.com/keys
  // e define a variável de ambiente GROQ_API_KEY no servidor. NUNCA a escrevas aqui.
  ia: {
    ativa: true,
    baseURL: "https://api.groq.com/openai/v1",
    modelo: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
  },
};
