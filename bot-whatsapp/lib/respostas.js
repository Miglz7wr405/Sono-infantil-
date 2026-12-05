// =====================================================================
//  RESPOSTAS PRONTAS — curtas, uma ideia por mensagem (estilo X1)
//  Estrutura AIDA: Atenção → Interesse → Desejo → Ação.
//  Cada intenção devolve "bolhas" curtas que o bot envia em sequência.
//
//  Ações especiais que o bot executa a seguir ao texto:
//    video: true        → envia o vídeo de apresentação
//    depoimentos: N     → envia N depoimentos reais da pasta
//    aguarda: "x"       → fica à espera de uma resposta específica (ex.: SIM)
//    estado: "x"        → fase da cliente (interessado, aguardando_pagamento…)
//    avisarDono: true   → manda-te um aviso
// =====================================================================

const C = require("../config");
const P = C.produto;
const MT = (v) => `${v} ${P.moeda}`;
const preco = MT(P.preco);
const antigo = MT(P.precoAntigo);
const promo = P.promocao ? `🎁 *${P.promocao.toUpperCase()}*` : "🎁 *PREÇO ESPECIAL*";
const porDia = Math.ceil(P.preco / 30);
const prova = () => (C.provaSocial ? `\n💬 ${C.provaSocial}` : "");

const contaOk = (c) => c && c.numero && !/X{3,}/i.test(c.numero) && c.ativo !== false;
const blocoPagamento = () => {
  const db = require("./db");
  const { mpesa, emola } = db.contasPagamento();
  const linhas = [`💳 *Pague ${preco}:*`];
  const usar = [contaOk(mpesa) && ["M-Pesa", mpesa], contaOk(emola) && ["e-Mola", emola]].filter(Boolean);
  // se ainda nada foi configurado, mostra os dois (para o dono reparar)
  for (const [nome, c] of usar.length ? usar : [["M-Pesa", mpesa], ["e-Mola", emola]]) {
    linhas.push(``, `📲 *${nome}:* ${c.numero}`, `👤 ${c.nome}`);
  }
  linhas.push(``, `📩 Depois de pagar, envie o *comprovativo* aqui.`);
  return linhas.join("\n");
};

const precoCurto = () => `${promo}\n~${antigo}~ ➜ *${preco}* 🔥`;

const INTENCOES = [
  // ---------------------------------------------------------------- ATENÇÃO
  {
    id: "saudacao",
    curta: true,
    chaves: ["ola", "oi", "oii", "bom dia", "boa tarde", "boa noite", "boas", "hello", "tudo bem", "alo", "ola tudo bem", "quero saber", "quero saber mais", "vi o anuncio", "vim do anuncio", "info", "informacao", "informacoes", "mais informacoes"],
    msgs: (c) => [
      `Olá${c?.nome ? ", " + primeiroNome(c.nome) : ", mamã"}! 👋💛\nBem-vinda ao *Noites Tranquilas* 🌙`,
      `Diga-me uma coisa:\no seu bebé acorda *quantas vezes* por noite? 😴\n\n1️⃣ 1 a 2 vezes\n2️⃣ 3 a 4 vezes\n3️⃣ 5 ou mais 😩`,
    ],
    aguarda: "acordares",
  },

  // ---------------------------------------------------------------- INTERESSE / DESEJO
  {
    id: "conteudo",
    chaves: ["o que tem", "o que vem", "o que recebo", "conteudo", "como funciona", "o que inclui", "o que traz", "explica", "detalhes", "ebook", "e book", "guia", "plano", "metodo", "ver como funciona", "como e"],
    msgs: () => [
      `📘 *No guia a mamã recebe:*\n\n✅ Plano de 7 Dias — noite a noite\n✅ Tabela do sono (0 a 3 anos)\n✅ Ritual de 5 passos para adormecer\n✅ Como tirar o colo/mamar para dormir\n✅ O que fazer às 3 da manhã\n🎁 Bónus: Diário do Sono + canções`,
      `Veja em 50 segundos 👇`,
    ],
    video: true,
    depois: () => [`${precoCurto()}\n\nQuer começar *hoje à noite*? Responda *QUERO* 👇`],
    estado: "interessado",
    aguarda: "quero",
  },
  {
    id: "preco",
    chaves: ["preco", "quanto custa", "quanto e", "quanto fica", "valor", "custa quanto", "qual o preco", "quanto sai", "custo", "quanto"],
    msgs: () => [
      `${precoCurto()}\n\n✅ Pagamento único\n♾️ O guia é seu para sempre\n🛡️ Garantia de ${P.garantiaDias} dias`,
      `Envio já os dados para pagar? Responda *SIM* 💛`,
    ],
    estado: "interessado",
    aguarda: "pagar",
  },
  {
    id: "entrega",
    chaves: ["como recebo", "como vou receber", "recebo como", "entrega", "envia como", "onde recebo", "pdf", "fisico", "livro fisico", "imprimir", "impresso", "tenho que imprimir"],
    msgs: () => [
      `📩 Recebe *aqui no WhatsApp*, logo após o pagamento.\n📱 É digital (PDF): lê no telemóvel, *sem imprimir*.`,
      `Pode começar *hoje à noite* 🌙\nEnvio os dados? Responda *SIM*`,
    ],
    estado: "interessado",
    aguarda: "pagar",
  },
  {
    id: "idade",
    chaves: ["idade", "meses", "mes", "anos", "ano", "recem nascido", "serve para", "meu bebe tem", "minha bebe tem", "o meu filho tem", "a minha filha tem", "gemeos", "gemeas"],
    msgs: () => [
      `👶 Serve para bebés dos *0 aos 3 anos*.\n📊 Tem a tabela de sono certa para cada idade: sestas e hora de deitar.`,
      `Quer começar com o seu hoje? Responda *QUERO* 💛`,
    ],
    estado: "interessado",
    aguarda: "quero",
  },
  {
    id: "chorar",
    chaves: ["chorar", "choro", "deixar chorar", "chora muito", "nao quero que chore", "sem chorar"],
    msgs: () => [
      `🤍 *Não!* Nada de o deixar a chorar sozinho.\nO método é gradual — a mamã fica sempre ao lado dele.`,
      `Ele aprende a adormecer *sentindo-se seguro* 💛\nQuer ver como? Responda *SIM*`,
    ],
    estado: "interessado",
    aguarda: "ver",
  },
  {
    id: "resultados",
    chaves: ["funciona", "resulta", "da resultado", "garante", "garantido", "sera que funciona", "eficaz", "quanto tempo", "em quantos dias", "quando vejo", "resultado", "serve mesmo"],
    msgs: () => [
      `💛 Muitas mamãs notam diferença *em poucos dias* quando seguem o plano noite a noite.${prova()}`,
      `E a mamã não arrisca nada:\n🛡️ *${P.garantiaDias} dias de garantia* — se não ajudar, devolvemos.\n\nComeçamos? Responda *QUERO*`,
    ],
    depoimentos: 1,
    estado: "interessado",
    aguarda: "quero",
  },
  {
    id: "depoimentos",
    chaves: ["depoimento", "depoimentos", "prova", "provas", "testemunho", "testemunhos", "alguem ja comprou", "quem comprou", "feedback", "opiniao", "clientes", "video", "videos", "manda video", "ver video"],
    msgs: () => [`Claro, mamã! Veja 👇`],
    depoimentos: 2,
    video: "seNaoHouverDepoimentos",
    depois: () => [`A próxima pode ser a mamã 💛\nResponda *QUERO* e começa *hoje à noite* 🌙`],
    estado: "interessado",
    aguarda: "quero",
  },
  {
    id: "garantia",
    chaves: ["garantia", "devolucao", "devolver", "reembolso", "se nao funcionar", "e se nao resultar", "dinheiro de volta"],
    msgs: () => [
      `🛡️ *Garantia de ${P.garantiaDias} dias*\nSiga o plano. Se não ajudar, devolvemos os ${preco}. Sem perguntas.`,
      `Risco zero para si 💛\nComeçamos? Responda *QUERO*`,
    ],
    estado: "interessado",
    aguarda: "quero",
  },

  // ---------------------------------------------------------------- OBJEÇÕES
  {
    id: "confianca",
    chaves: ["golpe", "burla", "e real", "confiavel", "confiar", "fraude", "enganar", "e verdade", "medo", "nao confio"],
    msgs: () => [
      `Entendo a sua preocupação 🙏\n\n✅ Paga a uma *pessoa real* (M-Pesa/e-Mola)\n✅ Recebe *aqui nesta conversa*\n✅ *${P.garantiaDias} dias de garantia*`,
      `Veja o plano em 50 segundos 👇`,
    ],
    video: true,
    depois: () => [`Ficou mais tranquila? 💛 Responda *QUERO* para começar.`],
    estado: "interessado",
    aguarda: "quero",
  },
  {
    id: "caro",
    chaves: ["caro", "muito caro", "desconto", "baixa", "barato", "mais barato", "fazer por", "negociar", "faz por", "deixa por", "300", "250", "200", "150", "100"],
    msgs: () => [
      `Entendo, mamã 💛\nMas veja: era *${antigo}*, hoje está a *${preco}*.`,
      `São menos de *${porDia} MT por dia* durante um mês…\npor noites dormidas e um bebé mais calmo 😴`,
      `E com garantia de ${P.garantiaDias} dias 🛡️\nEnvio os dados? Responda *SIM*`,
    ],
    estado: "interessado",
    aguarda: "pagar",
  },
  {
    id: "pensar",
    chaves: ["vou pensar", "pensar", "depois", "mais tarde", "amanha", "outro dia", "logo mais", "ver depois", "deixa ver", "vou ver", "vamos ver", "talvez", "ainda nao", "nao sei"],
    msgs: () => [
      `Claro, mamã 💛 Só uma pergunta:\nquantas noites mais quer passar acordada? 😔`,
      `O plano começa *hoje à noite* — e está a *${preco}*${P.promocao ? ` só na ${P.promocao}` : ""} 🔥\n\nEnvio os dados? Responda *SIM*`,
    ],
    estado: "interessado",
    aguarda: "pagar",
  },
  {
    id: "marido",
    chaves: ["marido", "esposo", "pai do bebe", "meu homem", "falar com ele", "perguntar ao", "consultar"],
    msgs: () => [`Boa ideia decidirem juntos 💛\nMostre-lhe este vídeo de 50 segundos 👇`],
    video: true,
    depois: () => [`Quando decidirem, é só dizer *QUERO* aqui 🌙`],
    estado: "interessado",
    aguarda: "quero",
  },
  {
    id: "semdinheiro",
    chaves: ["nao tenho dinheiro", "sem dinheiro", "fim do mes", "salario", "ainda nao recebi", "nao tenho agora", "sem saldo", "nao tenho saldo"],
    msgs: () => [
      `Sem stress, mamã 💛 Acontece.`,
      `Quando puder, é só escrever *QUERO* aqui — e começa nessa mesma noite 🌙`,
    ],
    estado: "interessado",
  },

  // ---------------------------------------------------------------- AÇÃO
  {
    id: "comprar",
    chaves: ["quero comprar", "quero", "comprar", "como pago", "como pagar", "pagar", "pagamento", "mpesa", "m pesa", "emola", "e mola", "numero para pagar", "aceito", "bora", "vamos", "manda os dados", "envia os dados", "dados", "quero o plano", "quero o guia", "quero o ebook", "fechado", "pode mandar"],
    msgs: () => [`Perfeito, mamã! 🥳`, blocoPagamento(), `⚡ Assim que confirmarmos o pagamento, o guia chega *aqui*.\nE começa *hoje à noite* 🌙`],
    estado: "aguardando_pagamento",
  },
  {
    id: "comprovativo",
    chaves: ["paguei", "ja paguei", "pago", "transferi", "enviei", "fiz o pagamento", "comprovativo", "ja enviei", "ja transferi", "esta pago", "ja mandei", "fiz a transferencia", "ja fiz a transferencia", "ja fiz o pagamento", "transferencia feita", "ja depositei"],
    msgs: () => [
      `Obrigada, mamã! 🙏💛\n⏳ Aguarde um momento, estamos a *verificar* o seu pagamento.`,
      `📩 Se ainda não enviou, mande aqui o *comprovativo* — ajuda a confirmar mais rápido.\n✅ Assim que estiver tudo ok, enviamos o seu guia *aqui* 💛`,
    ],
    estado: "aguardando_pagamento",
    avisarDono: true,
  },

  // ---------------------------------------------------------------- OUTROS
  {
    id: "doente",
    chaves: ["doente", "febre", "medico", "pediatra", "remedio", "medicamento", "ronca", "respirar", "refluxo", "colica", "colicas", "dor", "dentes", "dentinhos"],
    msgs: () => [
      `💛 A saúde dele vem primeiro.\n🩺 Com febre, dor ou dificuldade a respirar, fale com o *pediatra*.`,
      `O plano ajuda na *rotina de sono* — quando ele estiver bem, começamos 🌙`,
    ],
  },
  {
    id: "humano",
    chaves: ["falar com alguem", "quero falar", "falar com uma pessoa", "uma pessoa", "atendente", "pessoa real", "humano", "ligar", "chamada", "responsavel", "dono"],
    msgs: () => [`Claro! 🙋‍♀️ Já chamei a nossa equipa — respondem aqui em breve 💛`],
    avisarDono: true,
  },
  {
    id: "menu",
    chaves: ["menu", "ajuda", "opcoes"],
    curta: true,
    msgs: () => [menuCliente()],
    aguarda: "menu",
  },
  {
    id: "obrigado",
    chaves: ["obrigado", "obrigada", "valeu", "agradeco", "brigada", "thanks", "ok obrigada", "ta bem", "ok"],
    curta: true,
    msgs: () => [`De nada, mamã! 💛 Estou aqui para o que precisar 🌙`],
  },
  {
    id: "parar",
    chaves: ["parar", "stop", "nao quero", "nao tenho interesse", "sem interesse", "pare", "nao me mande", "nao mande mais", "cancelar", "nao obrigada"],
    curta: true,
    msgs: () => [`Tudo bem, mamã 💛 Não volto a incomodar.\nSe precisar, é só escrever *OLÁ* 🌙`],
    estado: "parou",
  },
];

// Resposta quando a cliente diz quantas vezes o bebé acorda (depois da saudação)
function respostaAcordares(n) {
  const intro = {
    1: `Já é um bom começo 💛 mas cada acordar ainda pesa, não é?`,
    2: `3 a 4 vezes… 😮‍💨 isso cansa qualquer mãe.`,
    3: `5 ou mais… 😔 a mamã quase não dorme.`,
  }[n];
  return [
    `${intro}\nE a culpa *não é sua* — ele só ainda não sabe voltar a dormir sozinho.`,
    `O *Plano de 7 Dias* ensina isso, noite a noite,\n*sem o deixar a chorar sozinho* 🤍`,
    `Quer ver como funciona? Responda *SIM* 👇`,
  ];
}

function menuCliente() {
  return `Como posso ajudar? Responda o *número* 👇\n\n1️⃣ Preço\n2️⃣ O que vem no guia\n3️⃣ Como pagar\n4️⃣ Como recebo\n5️⃣ Garantia\n6️⃣ Ver depoimentos\n7️⃣ Falar com uma pessoa`;
}
const MENU_NUMEROS = { 1: "preco", 2: "conteudo", 3: "comprar", 4: "entrega", 5: "garantia", 6: "depoimentos", 7: "humano" };

// ---------------------------------------------------------------- RECUPERAÇÃO
// Para quem mostrou interesse e parou de responder. Curtas, com gancho.
const SEGUIMENTOS = [
  { msgs: () => [`Mamã, ficou alguma dúvida? 🤔\nVeja este vídeo rápido 👇`], video: true, depois: () => [`Responda *QUERO* e começa hoje à noite 🌙`] },
  { msgs: () => [`😔 Esta noite vai ser igual às outras…\nou a *1ª noite do plano*? 🌙`], depoimentos: 1, depois: () => [`Ainda está a *${preco}* 🔥\nResponda *QUERO* 👇`] },
  { msgs: () => [`Olá, mamã ☀️\nComo foi a noite com o bebé? 😴`] },
  { msgs: () => [`Mamã, vou fechar o seu atendimento 🙏\n\nSe ainda quiser o plano a *${preco}*, responda *QUERO* agora 💛`] },
];

function primeiroNome(n) {
  const p = String(n || "").trim().split(/\s+/)[0] || "";
  return /^[\p{L}]{2,20}$/u.test(p) ? p : "mamã";
}

module.exports = { INTENCOES, MENU_NUMEROS, SEGUIMENTOS, menuCliente, blocoPagamento, precoCurto, respostaAcordares };
