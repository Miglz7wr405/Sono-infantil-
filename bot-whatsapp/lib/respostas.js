// =====================================================================
//  RESPOSTAS PRONTAS (o "conhecimento" base do bot)
//  Cada intenção tem palavras-chave e uma lista de mensagens que o bot
//  envia em sequência (com "a escrever…" entre elas).
//  Para respostas novas sem mexer no código, usa o comando .ensinar
// =====================================================================

const C = require("../config");
const P = C.produto;
const preco = `${P.preco} ${P.moeda}`;
const antigo = `${P.precoAntigo} ${P.moeda}`;
const poupa = `${P.precoAntigo - P.preco} ${P.moeda}`;
const promo = P.promocao ? `🎁 *${P.promocao.toUpperCase()}*` : "🎁 *PREÇO ESPECIAL*";

const pagamento = () =>
  [
    `💳 *COMO PAGAR — é rápido (2 minutos)*`,
    ``,
    `📲 *M-Pesa:* ${C.pagamento.mpesa.numero}`,
    `   Nome: ${C.pagamento.mpesa.nome}`,
    ``,
    `📲 *e-Mola:* ${C.pagamento.emola.numero}`,
    `   Nome: ${C.pagamento.emola.nome}`,
    ``,
    `💰 Valor: *${preco}*`,
    ``,
    `✅ Depois de pagar, *envie aqui a foto ou print do comprovativo*.`,
    `📩 Recebe o guia logo a seguir, aqui mesmo no WhatsApp — e pode começar *hoje à noite*. 🌙`,
  ].join("\n");

const oferta = () =>
  [
    `${promo}`,
    ``,
    `📘 *${P.nome}*`,
    ``,
    `❌ ~De ${antigo}~`,
    `✅ *Por apenas ${preco}*  (poupa ${poupa})`,
    ``,
    `💛 Pagamento único · é seu para sempre`,
    `🛡️ Garantia de ${P.garantiaDias} dias`,
  ].join("\n");

const INTENCOES = [
  {
    id: "saudacao",
    chaves: ["ola", "oi", "bom dia", "boa tarde", "boa noite", "boas", "hello", "ola tudo bem", "tudo bem", "saudacoes", "alo"],
    curta: true,
    msgs: () => [
      `Olá, mamã! 👋💛 Seja muito bem-vinda ao *Noites Tranquilas* 🌙`,
      [
        `Sei bem como é… 😔 o bebé acorda *3, 4, 5 vezes* por noite, só adormece ao colo ou a mamar, e a mamã já nem se lembra da última noite que dormiu de seguida.`,
        ``,
        `Foi exatamente para isso que criámos o *Plano de 7 Dias* — para ajudar o seu bebé a dormir melhor, *com carinho e sem o deixar a chorar sozinho*. 🤍`,
      ].join("\n"),
      menuCliente(),
    ],
  },
  {
    id: "preco",
    chaves: ["preco", "quanto custa", "quanto e", "quanto fica", "valor", "custa quanto", "qual o preco", "quanto sai", "custo", "mt"],
    msgs: () => [
      oferta(),
      [
        `👉 Pense assim: é menos do que *1 noite bem dormida* vale para si. 😴`,
        ``,
        `Quer que lhe envie já os dados para pagar por *M-Pesa ou e-Mola*? Responda *SIM* 💛`,
      ].join("\n"),
    ],
    estado: "interessado",
  },
  {
    id: "comprar",
    chaves: ["quero comprar", "quero", "sim", "comprar", "como pago", "como pagar", "pagar", "pagamento", "mpesa", "m pesa", "emola", "e mola", "numero para pagar", "conta", "aceito", "bora", "vamos", "manda", "envia os dados", "quero o plano", "quero o guia", "quero o ebook"],
    msgs: () => [
      `Que bom, mamã! 🥳 Excelente decisão — *hoje à noite* já começa a mudar a rotina do seu bebé. 🌙`,
      pagamento(),
    ],
    estado: "aguardando_pagamento",
  },
  {
    id: "comprovativo",
    chaves: ["paguei", "ja paguei", "pago", "transferi", "enviei", "fiz o pagamento", "comprovativo", "ja enviei", "ja transferi", "esta pago"],
    msgs: () => [
      [
        `Recebido! 🙏💛 Obrigada pela confiança, mamã.`,
        ``,
        `⏳ Estamos a confirmar o seu pagamento — é rapidinho.`,
        `📩 Assim que confirmar, o guia chega *aqui mesmo* nesta conversa.`,
        ``,
        `Se ainda não enviou, mande a *foto/print do comprovativo* aqui. 📸`,
      ].join("\n"),
    ],
    estado: "comprovativo",
    avisarDono: true,
  },
  {
    id: "conteudo",
    chaves: ["o que tem", "o que vem", "o que recebo", "conteudo", "como funciona", "o que e", "o que inclui", "o que traz", "explica", "detalhes", "mais informacao", "info", "informacoes", "ebook", "e book", "guia", "plano"],
    msgs: () => [
      [
        `📘 *O QUE RECEBE NO NOITES TRANQUILAS*`,
        ``,
        `🗓️ *Plano de 7 Dias* — o que fazer em cada noite, passo a passo`,
        `📊 *Tabela do sono por idade (0–3 anos)* — sestas e hora de deitar certas`,
        `🌙 *Ritual da hora de dormir em 5 passos*`,
        `🤱 *Como tirar o colo (ou o mamar) para adormecer* — aos poucos, com carinho`,
        `⚠️ *Os 7 erros que fazem o bebé acordar mais*`,
        `⏰ *O que fazer quando ele acorda às 3 da manhã*`,
        `🛏️ *Sono seguro* — o essencial`,
        ``,
        `🎁 *BÓNUS:* Diário do Sono (7 dias) + Ruído branco e canções de embalar`,
      ].join("\n"),
      [
        `📱 Lê tudo no telemóvel, em linguagem simples, de mãe para mãe.`,
        ``,
        oferta(),
        ``,
        `Quer garantir o seu agora? Responda *QUERO* 💛`,
      ].join("\n"),
    ],
    estado: "interessado",
  },
  {
    id: "entrega",
    chaves: ["como recebo", "como vou receber", "recebo como", "entrega", "envia como", "onde recebo", "pdf", "fisico", "livro fisico", "imprimir", "impresso"],
    msgs: () => [
      [
        `📩 *Recebe tudo aqui no WhatsApp*, logo depois de confirmarmos o pagamento.`,
        ``,
        `📱 É um guia digital (PDF) — lê no telemóvel, *não precisa de imprimir*.`,
        `♾️ Fica seu para sempre.`,
        ``,
        `Pode começar *hoje à noite*. 🌙 Quer os dados para pagar? Responda *SIM*.`,
      ].join("\n"),
    ],
    estado: "interessado",
  },
  {
    id: "idade",
    chaves: ["idade", "meses", "mes", "anos", "ano", "recem nascido", "recem-nascido", "bebe de", "serve para", "meu bebe tem", "minha bebe tem", "o meu filho tem", "a minha filha tem"],
    msgs: () => [
      [
        `👶 *Serve para bebés dos 0 aos 3 anos.*`,
        ``,
        `O guia tem uma *tabela do sono para cada idade* (0–3m, 3–6m, 6–9m, 9–12m, 1–2 anos e 2–3 anos), com o número de sestas e a hora certa de deitar.`,
        ``,
        `💡 Nos bebés até 6 meses, as mamadas da noite ainda são normais — o plano respeita isso.`,
        ``,
        `Qual é a idade do seu bebé? 💛`,
      ].join("\n"),
    ],
    estado: "interessado",
  },
  {
    id: "chorar",
    chaves: ["chorar", "choro", "deixar chorar", "sozinho", "chora muito", "metodo", "cry", "nao quero que chore"],
    msgs: () => [
      [
        `🤍 *Não, não vai deixar o seu bebé a chorar sozinho.*`,
        ``,
        `O método é *gradual e com carinho*: a mamã fica sempre perto dele, troca aos poucos o embalar pela sua presença (mão no peito, "shh", canção baixinha).`,
        ``,
        `Ele aprende a adormecer *sentindo-se seguro*. 💛`,
      ].join("\n"),
    ],
    estado: "interessado",
  },
  {
    id: "resultados",
    chaves: ["funciona", "resulta", "da resultado", "garante", "garantido", "sera que funciona", "verdade", "eficaz", "quanto tempo", "em quantos dias", "quando vejo", "resultado"],
    msgs: () => [
      [
        `💛 Cada bebé tem o seu ritmo — mas o caminho é o mesmo: *rotina + pequenos passos + constância*.`,
        ``,
        `✅ Muitas mamãs notam diferença *em poucos dias* quando seguem o plano noite a noite.`,
        `⚠️ As noites 2 e 3 costumam ser as mais difíceis — é mesmo antes de melhorar.`,
        ``,
        `🛡️ E está protegida: tem *${P.garantiaDias} dias de garantia*. Se seguir o plano e achar que não ajudou, devolvemos o seu dinheiro.`,
      ].join("\n"),
    ],
    estado: "interessado",
    enviarProvas: 1,
  },
  {
    id: "depoimentos",
    chaves: ["depoimento", "depoimentos", "prova", "provas", "testemunho", "testemunhos", "alguem ja comprou", "quem comprou", "feedback", "opiniao", "clientes", "video de cliente", "resultados de clientes"],
    msgs: () => [], // tratado à parte (envia provas reais da pasta database/provas)
    estado: "interessado",
    enviarProvas: 3,
  },
  {
    id: "garantia",
    chaves: ["garantia", "devolucao", "devolver", "reembolso", "se nao funcionar", "e se nao resultar", "dinheiro de volta"],
    msgs: () => [
      [
        `🛡️ *GARANTIA DE ${P.garantiaDias} DIAS — risco zero para si*`,
        ``,
        `Siga o plano durante ${P.garantiaDias} dias. Se achar que não ajudou, envie-nos uma mensagem e *devolvemos o seu dinheiro*. Sem perguntas.`,
        ``,
        `Ou seja: a mamã só tem a ganhar. 💛 Quer começar? Responda *QUERO*.`,
      ].join("\n"),
    ],
    estado: "interessado",
  },
  {
    id: "confianca",
    chaves: ["golpe", "burla", "e real", "confiavel", "confiar", "seguro", "fraude", "enganar", "e verdade", "medo"],
    msgs: () => [
      [
        `Entendo perfeitamente a sua preocupação, mamã. 🙏`,
        ``,
        `✅ Paga por *M-Pesa ou e-Mola*, direto a uma pessoa real`,
        `✅ Recebe o guia *aqui nesta conversa*`,
        `✅ Tem *${P.garantiaDias} dias de garantia* — se não ajudar, devolvemos`,
        ``,
        `Pode ver tudo sobre o plano aqui 👉 ${P.linkPagina}`,
      ].join("\n"),
    ],
    estado: "interessado",
    enviarProvas: 1,
  },
  {
    id: "caro",
    chaves: ["caro", "muito caro", "desconto", "baixa", "menos", "barato", "nao tenho dinheiro", "sem dinheiro", "fazer por", "mais barato", "negociar", "300", "250", "200"],
    msgs: () => [
      [
        `Entendo, mamã. 💛 Deixe-me pôr as coisas assim:`,
        ``,
        `💸 O preço normal é *${antigo}*. ${P.promocao ? `Na *${P.promocao}*` : "Agora"} está a *${preco}* — já com *${poupa} de desconto*.`,
        ``,
        `😴 Quanto vale para si voltar a dormir? Ter paciência de manhã? Ver o bebé mais calmo?`,
        ``,
        `🛡️ E tem *${P.garantiaDias} dias de garantia*: se não ajudar, devolvemos.`,
      ].join("\n"),
      `Posso enviar-lhe os dados para pagar? Responda *SIM* e começa *hoje à noite*. 🌙`,
    ],
    estado: "interessado",
  },
  {
    id: "doente",
    chaves: ["doente", "febre", "medico", "pediatra", "remedio", "medicamento", "ronca", "respirar", "refluxo", "colica", "colicas", "dor"],
    msgs: () => [
      [
        `💛 Obrigada por partilhar, mamã.`,
        ``,
        `O *Noites Tranquilas* é um guia sobre *rotinas de sono* — não substitui o pediatra.`,
        ``,
        `🩺 Se o bebé tem febre, dor, cólicas fortes, dificuldade em respirar ou ronca muito, *fale primeiro com o pediatra*. A saúde dele vem sempre primeiro.`,
        ``,
        `Quando ele estiver bem, o plano ajuda a criar uma rotina de sono mais calma. 🌙`,
      ].join("\n"),
    ],
  },
  {
    id: "humano",
    chaves: ["falar com alguem", "quero falar", "falar com uma pessoa", "uma pessoa", "atendente", "pessoa real", "humano", "falar contigo", "falar consigo", "ligar", "chamada", "responsavel", "dono"],
    msgs: () => [
      `Claro, mamã! 🙋‍♀️ Já avisei a nossa equipa — vai responder-lhe aqui em breve. 💛\n\nEnquanto isso, se quiser, escreva a sua dúvida que eu tento ajudar.`,
    ],
    avisarDono: true,
  },
  {
    id: "obrigado",
    chaves: ["obrigado", "obrigada", "valeu", "agradeco", "brigada", "thanks", "ok obrigada"],
    curta: true,
    msgs: () => [`De nada, mamã! 💛 Estou aqui para o que precisar. Boa noite de sono para vocês os dois! 🌙😴`],
  },
  {
    id: "parar",
    chaves: ["parar", "stop", "nao quero", "nao tenho interesse", "sem interesse", "pare", "nao me mande", "sair", "cancelar"],
    curta: true,
    msgs: () => [`Tudo bem, mamã. 💛 Não lhe envio mais mensagens. Se um dia precisar, é só escrever *OLÁ*. Muitas noites tranquilas para si! 🌙`],
    estado: "parou",
  },
];

function menuCliente() {
  return [
    `Como posso ajudar? Responda com o *número*: 👇`,
    ``,
    `1️⃣ Quanto custa?`,
    `2️⃣ O que vem no guia?`,
    `3️⃣ Como pago? (M-Pesa / e-Mola)`,
    `4️⃣ Como recebo?`,
    `5️⃣ Garantia`,
    `6️⃣ Ver depoimentos`,
    `7️⃣ Falar com uma pessoa`,
  ].join("\n");
}

// número do menu → intenção
const MENU_NUMEROS = { 1: "preco", 2: "conteudo", 3: "comprar", 4: "entrega", 5: "garantia", 6: "depoimentos", 7: "humano" };

// Mensagens de seguimento (para quem mostrou interesse e ficou calada)
const SEGUIMENTOS = [
  () => [
    [
      `Mamã, ainda está por aí? 💛`,
      ``,
      `Sei que a rotina com o bebé é corrida… mas pense nisto: *esta noite* pode ser igual às outras — ou pode ser a *primeira noite do plano*. 🌙`,
      ``,
      `Responda *QUERO* e envio-lhe os dados para pagar. Leva 2 minutos. ⏱️`,
    ].join("\n"),
  ],
  () => [
    [
      `😔 Cada noite mal dormida pesa: na paciência, no trabalho, na casa… e o bebé também sente.`,
      ``,
      `E quanto mais tempo passa, *mais o hábito se instala* — se ele aprendeu a adormecer só ao colo, vai pedir colo em cada acordar.`,
      ``,
      `✅ O plano mostra-lhe *exatamente* o que fazer, uma noite de cada vez.`,
      `🛡️ Com ${P.garantiaDias} dias de garantia.`,
    ].join("\n"),
  ],
  () => [
    [
      `${promo}`,
      ``,
      `Mamã, passo só para lembrar: o *Noites Tranquilas* está a *${preco}* (em vez de ${antigo}). 💛`,
      ``,
      `Imagine daqui a 7 noites: o bebé a dormir melhor e a mamã a acordar descansada. 😴✨`,
      ``,
      `Se quiser começar, é só responder *QUERO*. Se não, não volto a incomodar. 🙏`,
    ].join("\n"),
  ],
];

module.exports = { INTENCOES, MENU_NUMEROS, SEGUIMENTOS, menuCliente, pagamento, oferta };
