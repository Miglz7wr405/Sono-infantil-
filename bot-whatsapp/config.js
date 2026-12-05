// =====================================================================
//  CONFIGURAÇÃO DO BOT — preenche só esta página
// =====================================================================

module.exports = {
  // Teu número pessoal (dono): recebe os comprovativos e dá comandos.
  // Não precisas de mexer: o node index.js pergunta-o na 1ª vez (ou usa .dono 258…).
  // 258 + número, sem "+" nem espaços. Ex.: "258841234567"
  dono: "2588XXXXXXXX",

  prefixo: ".",

  // ----------------------------------------------------------- PAGAMENTO
  // Preenche com os teus dados reais.
  pagamento: {
    mpesa: { numero: "84XXXXXXX", nome: "NOME DO TITULAR" },
    emola: { numero: "867272348", nome: "Maria" },
  },

  // Entrega do ebook:
  //  false (recomendado) → a cliente recebe "aguarde, estamos a verificar";
  //    tu confirmas no M-Pesa/e-Mola e respondes .entregar <número>
  //    (ou respondes à mensagem do comprovativo com .entregar). Aí o bot
  //    manda "está tudo ok" + o ebook.
  //  true → o bot tenta conferir e entregar sozinho.
  entregaAutomatica: false,

  // ----------------------------------------------------------- PRODUTO
  produto: {
    nome: "Noites Tranquilas — Plano de 7 Dias",
    preco: 219,
    precoAntigo: 900,
    moeda: "MT",
    promocao: "Oferta de Dezembro", // "" para não falar em promoção
    linkPagina: "https://noites-tranquilas-brown.vercel.app/oferta",
    ficheiroEbook: "./entregavel/Noites-Tranquilas.pdf",
    garantiaDias: 7,
  },

  // Frase de prova social usada nas mensagens. Escreve SÓ o que for verdade.
  // Ex.: "Já ajudámos mais de 300 mamãs em Moçambique e no Brasil".
  // Deixa "" se ainda não tens números reais.
  provaSocial: "",

  // ----------------------------------------------------------- VÍDEOS
  // Vídeo de apresentação (o mesmo da página de vendas).
  videoApresentacao: "./midia/apresentacao.mp4",
  // Pasta com vídeos/fotos/áudios de DEPOIMENTOS REAIS de clientes
  // (com autorização delas). Basta copiar os ficheiros para lá.
  // O nome do ficheiro sem extensão vira a legenda (ex.: "Ana de Maputo.mp4").
  pastaDepoimentos: "./midia/depoimentos",

  // ----------------------------------------------------------- IA
  // Recomendado: Gemini (o mais inteligente e natural em português, e tem
  // plano grátis). Alternativa barata e muito boa: DeepSeek.
  //   gemini   → chave em https://aistudio.google.com/apikey
  //   deepseek → chave em https://platform.deepseek.com/api_keys
  // Não precisas de mexer aqui: ao fazer node index.js o bot pede a chave
  // e guarda-a em database/ia.json. Para trocar: node index.js --configurar
  // (Também aceita a variável de ambiente IA_API_KEY no servidor.)
  ia: {
    provedor: "gemini",
    chave: process.env.IA_API_KEY || "",
    modelo: process.env.IA_MODELO || "", // vazio = o melhor de cada provedor (ver lib/ia.js)
  },

  // ----------------------------------------------------------- COMPORTAMENTO
  digitarMs: { min: 900, max: 2600 },  // "a escrever…" antes de cada mensagem
  juntarMensagensMs: 3000,             // espera e junta msgs seguidas da cliente
  pausaQuandoDonoFalaMin: 60,          // bot cala-se se TU responderes à mão
  horarioSeguimento: { de: 8, ate: 21 }, // hora de Maputo
  // Recuperação de quem parou de responder (minutos depois da última msg dela)
  seguimentoMinutos: [15, 120, 1380, 2820],
};
