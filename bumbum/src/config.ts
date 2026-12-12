// ============================================================
//  CONFIG — altere apenas aqui.
// ============================================================
export const CONFIG = {
  nomeProduto: "Bumbum Empinado em 21 Dias",
  preco: 180,
  precoAntigo: 350,
  moeda: "MT",
  mostrarPrecoAntigo: false, // true → mostra "de 350 MT riscado". false → só 180 limpo.
  // Oferta: X minutos a contar desde a 1.ª vez que esta pessoa abre a página.
  // Quando chega ao fim recomeça sozinha — a oferta nunca aparece como terminada.
  minutosOferta: 30 * 24 * 60, // 30 dias

  // Número de WhatsApp: 258 + número, sem "+" nem espaços (ex.: "258852236070").
  whatsapp: "2588XXXXXXXX",

  // Links de pagamento (PaySuite). Vazio → abre o WhatsApp.
  linksPagamento: {
    emola: "",
    mpesa: "",
  },

  // Vídeo de vendas (VSL). Substitua pelo URL do vídeo (ex.: /video/vsl.mp4 ou um link do YouTube/Vimeo).
  // Deixe "" enquanto não houver vídeo — mostra um placeholder elegante em vez de um player partido.
  vslUrl: "/video/vsl-falando.mp4",

  // Depoimentos — exemplos ilustrativos. Trocar por reais.
  depoimentos: [
    { nome: "Neusa M.", cidade: "Maputo",  avatar: "/img/avatar-neusa.webp",
      texto: "Sempre fiz agachamento sem ver resultado. Com a ordem certa, finalmente sinto o glúteo a trabalhar — e sem dor na lombar." },
    { nome: "Dina C.",  cidade: "Matola",  avatar: "/img/avatar-dina.webp",
      texto: "Faço depois de pôr os miúdos a dormir. 20 minutos cabem no meu dia e não preciso de sair de casa." },
    { nome: "Amina S.", cidade: "Beira",   avatar: "/img/avatar-amina.webp",
      texto: "O checklist de postura mudou tudo. Já uso vestidos que estavam no armário há meses." },
    { nome: "Telma J.", cidade: "Nampula", avatar: "/img/avatar-telma.webp",
      texto: "Nos dias corridos faço a versão de 10 min. O que me ajudou foi não desistir." },
  ],
} as const;

export const avisoEtico =
  "Resultados variam de pessoa para pessoa. Este programa não substitui acompanhamento médico. Consulte um médico se estiver grávida ou tiver lesões.";
