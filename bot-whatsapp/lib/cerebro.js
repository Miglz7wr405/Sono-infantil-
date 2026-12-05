// Decide o que responder.
//  COM chave de IA (Gemini/DeepSeek): a IA responde a TUDO, como uma atendente
//    de WhatsApp Business. Usa o que o dono ensinou (.ensinar) e as respostas
//    prontas como base de conhecimento, e pede acoes ao sistema por etiquetas.
//  SEM IA (ou se a IA falhar): respostas ensinadas -> respostas prontas -> menu.
const C = require("../config");
const db = require("./db");
const ia = require("./ia");
const R = require("./respostas");

function normalizar(t) {
  return String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const contemFrase = (texto, frase) => (" " + texto + " ").includes(" " + frase + " ");
const palavras = (t) => new Set(normalizar(t).split(" ").filter((w) => w.length > 2));
const intencao = (id) => R.INTENCOES.find((i) => i.id === id);

const AFIRMATIVO = /^(sim|s|si|ss|quero|quero sim|sim quero|pode|pode ser|claro|ok|okay|bora|vamos|manda|mande|envia|envie|com certeza|yes|aceito|desejo|quero ver|sim por favor|por favor|pode mandar|pode enviar)( .*)?$/;
const NEGATIVO = /^(nao|n|nada|agora nao|nao obrigada|nao obrigado)$/;

// ---------- 0) respostas esperadas ----------
function respostaEsperada(c, n) {
  const ag = c?.aguarda;
  if (/^[1-7]$/.test(n) && ag !== "acordares") {
    const id = R.MENU_NUMEROS[n];
    return { ...montar(intencao(id), c), origem: id };
  }
  if (!ag) return null;

  if (ag === "acordares") {
    let v = null;
    const d = n.match(/\b(\d+)\b/);
    if (/^[123]$/.test(n)) v = Number(n);
    else if (d) v = Number(d[1]) <= 2 ? 1 : Number(d[1]) <= 4 ? 2 : 3;
    else if (/muitas|varias|toda hora|sempre|nao para|imensas|mil vezes|a noite toda/.test(n)) v = 3;
    else if (/uma vez|duas vezes|pouco|poucas/.test(n)) v = 1;
    else if (/tres|quatro/.test(n)) v = 2;
    if (v) return { msgs: R.respostaAcordares(v), aguarda: "ver", estado: "interessado", origem: "acordares" };
    return null;
  }

  const outra = procurarIntencao(n);
  const outraConta = outra && !["comprar", "obrigado", "saudacao", "menu"].includes(outra.id);
  if (n.split(" ").length <= 5 && AFIRMATIVO.test(n) && !outraConta) {
    if (ag === "ver") return { ...montar(intencao("conteudo")), origem: "conteudo" };
    if (ag === "pagar" || ag === "quero") return { ...montar(intencao("comprar")), origem: "comprar" };
  }
  if (NEGATIVO.test(n) && !outraConta && ["ver", "pagar", "quero"].includes(ag)) {
    return { ...montar(intencao("pensar")), origem: "pensar" };
  }
  return null;
}

// ---------- 1) respostas ensinadas ----------
function procurarEnsinado(texto) {
  const n = normalizar(texto);
  const pw = palavras(texto);
  let melhor = null;
  for (const e of db.ensinados()) {
    const q = normalizar(e.pergunta);
    let score = 0;
    if (n === q) score = 1;
    else if (q.length >= 4 && contemFrase(n, q)) score = 0.9;
    else {
      const qw = palavras(e.pergunta);
      if (qw.size) {
        let comum = 0;
        for (const w of qw) if (pw.has(w)) comum++;
        score = comum / Math.max(qw.size, Math.min(pw.size, qw.size + 2));
      }
    }
    if (score >= 0.6 && (!melhor || score > melhor.score)) melhor = { score, e };
  }
  return melhor && melhor.e;
}

// ---------- 2) respostas prontas ----------
function procurarIntencao(texto) {
  const n = normalizar(texto);
  if (!n) return null;
  const longa = n.split(" ").length > 6;
  // intenções "fortes" ganham sempre às curtas (saudação, obrigado, menu):
  // "boa noite, isso é golpe?" → confiança, não saudação
  let forte = null, curta = null;
  for (const it of R.INTENCOES) {
    for (const ch of it.chaves) {
      const f = normalizar(ch);
      if (!contemFrase(n, f)) continue;
      if (it.curta) { if (!longa && (!curta || f.length > curta.len)) curta = { it, len: f.length }; }
      else if (!forte || f.length > forte.len) forte = { it, len: f.length };
    }
  }
  // "parar" é curta mas tem de ganhar a "quero" ("não quero")
  if (curta && curta.it.id === "parar" && (!forte || curta.len >= forte.len)) return curta.it;
  return forte ? forte.it : curta ? curta.it : null;
}

function montar(it, c) {
  return {
    msgs: it.msgs(c),
    depois: it.depois ? it.depois(c) : [],
    video: it.video,
    depoimentos: it.depoimentos,
    estado: it.estado,
    aguarda: it.aguarda || null,
    avisarDono: it.avisarDono,
  };
}

// ---------- 3) IA ----------
// As respostas prontas viram "base de conhecimento" da IA (não são enviadas tal e qual)
function baseConhecimento() {
  return R.INTENCOES.filter((i) => !["menu", "obrigado", "parar", "saudacao"].includes(i.id))
    .map((i) => {
      let txt = "";
      try { txt = i.msgs({ nome: "", estado: "novo" }).join(" / ").replace(/\s+/g, " ").slice(0, 260); } catch {}
      return `- Se falar de "${i.chaves.slice(0, 4).join('", "')}": ${txt}`;
    })
    .join("\n");
}

function promptSistema(c) {
  const P = C.produto;
  const ens = db.ensinados().map((e) => `- "${e.pergunta}" → ${e.resposta}`).join("\n");
  return `És a Ana, agente de IA de WhatsApp Business e atendente de vendas do "Noites Tranquilas" no WhatsApp. Falas com mamãs de Moçambique, em português de Moçambique (trata por "mamã", usa "você/a senhora", nunca "tu"). És calorosa, segura e direta — como uma amiga que percebe de sono de bebés.

OBJETIVO: levar a mamã à compra com o método AIDA — prender a atenção, criar interesse, despertar desejo (bebé a dormir, mamã descansada), e pedir a ação (QUERO / SIM).

FORMATO (MUITO IMPORTANTE — vendas no X1):
- Mensagens CURTAS. No máximo 2 bolhas, separadas por uma linha em branco. Cada bolha com 1 a 3 linhas. Nunca textão.
- Uma ideia por bolha. *Negrito* com asteriscos para o essencial. 1 ou 2 emojis por bolha (💛🌙😴🤍✅🛡️🔥👇).
- Termina SEMPRE com uma pergunta ou um pedido claro: "Responda *QUERO* 👇", "Envio os dados? *SIM*", ou uma pergunta sobre o bebé.
- Usa gatilhos: dor (noites acordada, cansaço, culpa), desejo (acordar descansada), prova (garantia), urgência VERDADEIRA ("o plano começa hoje à noite", "${P.promocao || "preço especial"}").

PRODUTO
- ${P.nome}: guia digital (PDF) para bebés dos 0 aos 3 anos, entregue aqui no WhatsApp depois de confirmado o pagamento. Lê-se no telemóvel.
- Conteúdo: Plano de 7 Dias (1 observar e anotar · 2 fixar a hora de dormir · 3 ritual · 4 deitar sonolento · 5 tirar a ajuda aos poucos · 6 o que fazer nos acordares · 7 rever e ajustar), tabela do sono por idade, ritual de 5 passos, como tirar o colo/mamar para adormecer, 7 erros que fazem acordar mais, o que fazer às 3 da manhã, sono seguro. Bónus: Diário do Sono e ruído branco/canções.
- Método gradual e com carinho, SEM deixar o bebé a chorar sozinho.
- Preço: ${P.preco} ${P.moeda} (era ${P.precoAntigo} ${P.moeda})${P.promocao ? " — " + P.promocao : ""}. Pagamento único, é seu para sempre.
- Pagamento por M-Pesa ou e-Mola. Depois de pagar, a cliente envia o comprovativo aqui; a equipa VERIFICA o pagamento e envia o guia aqui no WhatsApp (diz 'aguarde, estamos a verificar'; nunca prometas entrega automática).
- Garantia de ${P.garantiaDias} dias: se seguir o plano e não ajudar, devolvemos o dinheiro.
${C.provaSocial ? `- Prova social (verdadeira): ${C.provaSocial}\n` : ""}
RESPOSTAS DO DONO (usa como verdade):
${ens || "(nenhuma)"}

AÇÕES — escreve a etiqueta numa linha sozinha no fim e o sistema executa:
[PAGAMENTO] quando ela quer comprar/pagar (o sistema envia os números de M-Pesa e e-Mola — NUNCA escrevas números de pagamento tu mesma).
[VIDEO] para enviar o vídeo de 50 segundos que explica o plano (bom para quem está indecisa ou desconfiada).
[DEPOIMENTOS] quando pede provas/depoimentos/vídeos de clientes.
[HUMANO] quando pede para falar com uma pessoa, ou há um problema que não sabes resolver.
[PAGOU] quando ela diz que já pagou/transferiu: agradece, diz "Aguarde um momento, estamos a verificar o seu pagamento" e pede o comprovativo se ainda não enviou.

COMO RESPONDER A CADA SITUAÇÃO (usa as ideias com as tuas palavras, adaptadas ao que ela disse):
${baseConhecimento()}

PROIBIDO
- Inventar depoimentos, números de clientes, cronómetros, "últimas vagas" ou promoções que não estão aqui.
- Promessas médicas ou absolutas ("garanto que dorme a noite toda"). Diz "ajuda", "muitas mamãs notam diferença".
- Dar conselhos de saúde: com febre, dor, dificuldade a respirar → pediatra.
- Inventar informações que não estão aqui: diz que vais confirmar com a equipa e usa [HUMANO].
- Falar de outros assuntos: responde numa linha com simpatia e volta ao sono do bebé.

Contexto: a cliente chama-se "${c?.nome || "?"}" e está na fase "${c?.estado || "novo"}".`;
}

async function perguntarIA(c, texto) {
  if (!ia.configurada()) return null;
  const hist = (c?.historico || []).slice(-10).map((h) => ({ role: h.papel === "bot" ? "assistant" : "user", content: h.texto }));
  // a última mensagem da cliente já está no histórico; evita duplicar
  if (hist.length && hist[hist.length - 1].role === "user") hist.pop();
  const out = await ia.conversar([{ role: "system", content: promptSistema(c) }, ...hist, { role: "user", content: texto }], {
    maxTokens: C.ia.provedor === "gemini" ? 1500 : 400,
  });
  if (!out) return null;

  const tags = new Set((out.match(/\[(PAGAMENTO|VIDEO|DEPOIMENTOS|HUMANO|PAGOU)\]/gi) || []).map((t) => t.toUpperCase().replace(/[\[\]]/g, "")));
  let texto2 = out.replace(/\[(PAGAMENTO|VIDEO|DEPOIMENTOS|HUMANO|PAGOU)\]/gi, "").replace(/\*\*(.+?)\*\*/g, "*$1*").trim();
  // no máximo 2 bolhas curtas
  let bolhas = texto2.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  if (bolhas.length > 2) bolhas = [bolhas[0], bolhas.slice(1).join("\n")];
  const res = { msgs: bolhas, depois: [], origem: "ia", estado: "interessado" };
  if (tags.has("PAGAMENTO")) { res.depois.push(R.blocoPagamento()); res.estado = "aguardando_pagamento"; }
  if (tags.has("VIDEO")) res.video = true;
  if (tags.has("DEPOIMENTOS")) res.depoimentos = 2;
  if (tags.has("HUMANO")) res.avisarDono = true;
  if (tags.has("PAGOU")) { res.avisarDono = true; res.origem = "comprovativo"; res.estado = "aguardando_pagamento"; }
  if (!res.msgs.length && !res.depois.length) return null;
  return res;
}

/**
 * Decide a resposta para uma mensagem de texto da cliente c.
 * Devolve { msgs, depois, video, depoimentos, estado, aguarda, avisarDono, origem }
 */
async function responder(c, texto) {
  const n = normalizar(texto);

  // 1º a IA (se houver chave). O pedido de "parar" é sempre respeitado sem IA.
  const pedido = procurarIntencao(texto);
  if (ia.configurada() && !(pedido && pedido.id === "parar")) {
    const rIA = await perguntarIA(c, texto);
    if (rIA) return rIA;
  }

  const esp = respostaEsperada(c, n);
  if (esp) return esp;

  const ens = procurarEnsinado(texto);
  if (ens) return { msgs: ens.resposta.split(/\n\s*\n/), origem: "ensinado", estado: "interessado" };

  const it = procurarIntencao(texto);
  if (it) return { ...montar(it, c), origem: it.id };

  const r = await perguntarIA(c, texto);
  if (r) return r;

  return { msgs: [`Hmm, não percebi bem, mamã 🙏`, R.menuCliente()], aguarda: "menu", origem: "menu" };
}

// ---------- dono a falar normal: a IA percebe qual comando é ----------
async function interpretarDono(texto, comandos, prefixo) {
  if (!ia.configurada()) return null;
  const lista = comandos.map((c) => `- ${prefixo}${c.uso || c.comando[0]} : ${c.descricao || ""}`).join("\n");
  const sistema = `És o assistente do DONO do bot de vendas "Noites Tranquilas" no WhatsApp. O dono escreve em linguagem normal (português de Moçambique, pode ter erros) e tu transformas o pedido num comando do bot.
COMANDOS DISPONÍVEIS:
${lista}

Responde APENAS com JSON, sem texto à volta:
{"comando": "nome do comando sem o ponto" ou null, "args": "argumentos exatamente como o comando espera" ou "", "resposta": "frase curta para o dono"}
Regras:
- Se o pedido corresponde a um comando, preenche "comando" e "args". Ex.: "mete o meu mpesa 841234567 em nome de Ana Sitoe" → {"comando":"mpesa","args":"841234567 Ana Sitoe","resposta":"Vou guardar o teu M-Pesa."}
- "manda o ebook ao 258841234567", "já confirmei, entrega" → comando entregar.
- "quantos clientes tenho", "como estão as vendas" → clientes.
- Se for só conversa ou pergunta sobre o negócio/vendas, "comando": null e responde em "resposta" (curto, útil, com 1 emoji).
- Nunca inventes números: se faltar um número ou nome necessário, "comando": null e pergunta-o em "resposta".`;
  const out = await ia.conversar([{ role: "system", content: sistema }, { role: "user", content: texto }], { maxTokens: C.ia.provedor === "gemini" ? 1500 : 300, temperatura: 0 });
  if (!out) return null;
  try {
    const j = JSON.parse(out.replace(/```json|```/g, "").trim().match(/\{[\s\S]*\}/)[0]);
    if (j.comando) j.comando = String(j.comando).replace(/^\./, "").toLowerCase();
    return j;
  } catch {
    return { comando: null, resposta: out.slice(0, 500) };
  }
}

module.exports = { interpretarDono, responder, normalizar, procurarIntencao, procurarEnsinado };
