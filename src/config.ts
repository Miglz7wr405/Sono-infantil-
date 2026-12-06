// =====================================================================
//  CONFIGURAÇÃO DO FUNIL — muda tudo aqui, não precisa de mexer no resto
// =====================================================================

export const CONFIG = {
  // Número de WhatsApp: 258 + número, sem "+" nem espaços. Ex.: "258841234567"
  whatsapp: "2588XXXXXXXX",

  // Preço
  preco: 219,
  precoAntigo: 900,
  moeda: "MT",

  // Links de pagamento (PaySuite). A página /pagamento mostra os dois botões.
  pagamento: {
    emola: "https://paysuite.tech/checkout/01m942bkyb524x5t9bpnnm36q5",
    mpesa: "https://paysuite.tech/checkout/01m9430gh3ng28tv804cet28t7",
  },

  // Faixa/selo da promoção (mude o nome quando mudar a campanha).
  // Ex.: "OFERTA DE DEZEMBRO", "BLACK FRIDAY", "PROMOÇÃO DE NATAL".
  // Deixe vazio ("") para esconder a faixa.
  // Escreva só o que for verdade: sem cronómetros nem "últimas vagas" falsos.
  promocao: "OFERTA DE BOAS-VINDAS",

  // Dias de oferta para CADA cliente, contados a partir da 1.ª vez que abre o site.
  // Mostra uma contagem decrescente real que nunca recomeça. Quando acaba, o site passa a
  // mostrar o precoAntigo e a mensagem do WhatsApp pede esse preço — cobre esse valor.
  // 0 = sem oferta (mostra sempre o preço normal, sem contagem).
  diasOferta: 12,
  // Na página /pagamento: a cliente tem X minutos para pagar a 219. Conta a partir da 1.ª vez
  // que abre essa página e nunca recomeça; quando acaba, a oferta desta cliente termina (preço normal).
  // 0 = desligado (a contagem foi tirada da página; sem contagem visível não há prazo escondido).
  minutosPagamento: 0,

  // Vídeo de vendas (VSL). Deixe src vazio para mostrar "Vídeo em breve".
  //  - youtube: cole o ID ou o link (ex.: "https://youtu.be/abc123")
  //  - vimeo:   cole o ID ou o link (ex.: "https://vimeo.com/123456")
  //  - mp4:     caminho/URL do ficheiro (ex.: "/video/vsl.mp4")
  //  capa: imagem que aparece antes de carregar no ▶ play
  //  vertical: true para vídeos em pé (9:16, tipo Reels/Stories); false para horizontais (16:9)
  vsl: { tipo: "mp4" as "youtube" | "vimeo" | "mp4", src: "/video/vsl-oferta.mp4", capa: "/imagens/vsl-oferta-capa.jpg" },

  // Vídeo HORIZONTAL que aparece no resultado do quiz, no lugar do texto do perfil.
  // Deixe src vazio para mostrar só o texto curto do perfil.
  vslResultado: { tipo: "mp4" as "youtube" | "vimeo" | "mp4", src: "/video/vsl-oferta.mp4", capa: "/imagens/vsl-oferta-capa.jpg" },

  // 0 = botão debaixo do vídeo sempre visível. Ex.: 45 = aparece aos 45 segundos.
  mostrarBotaoAposSegundos: 0,

  // IDs dos pixels (deixe vazio se não usar)
  pixelFacebook: "",
  pixelTikTok: "",
};

// Testemunhos REAIS de clientes. Enquanto estiver vazio, as secções de
// provas/testemunhos ficam escondidas. NÃO inventar.
// Exemplo: { nome: "Ana", cidade: "Maputo", texto: "…", foto: "/imagens/ana.jpg" }
export const TESTEMUNHOS: { nome: string; cidade: string; texto: string; foto?: string }[] = [];

// Imagens (ficheiros em /public/imagens). Para trocar, substitua o ficheiro
// com o mesmo nome ou mude o caminho aqui.
export const IMAGENS = {
  capaQuiz: "/imagens/capa-quiz.jpg",
  idade: {
    "0-6": "/imagens/idade-0-6m.jpg",
    "6-12": "/imagens/idade-6-12m.jpg",
    "1-2": "/imagens/idade-1-2a.jpg",
    "2-3": "/imagens/idade-2-3a.jpg",
  },
  // Foto do ecrã "Sabia?" do quiz e da secção "Não é culpa sua" da oferta.
  // Vazio = mostra um cartão com a lua em vez de foto.
  explicacaoNoite: "",
  maeDescansada: "/imagens/mae-descansada.jpg",
  resultado: "/imagens/resultado.jpg",
  maeCansada: "/imagens/mae-cansada.jpg",
  mockupProduto: "/imagens/mockup-produto.jpg",
  vslPlaceholder: "/imagens/vsl-placeholder.jpg",
};
