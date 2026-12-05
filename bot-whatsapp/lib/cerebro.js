// Decide o que responder: 1) respostas ensinadas  2) respostas prontas  3) IA  4) menu
const C = require("../config");
const db = require("./db");
const { INTENCOES, MENU_NUMEROS, menuCliente, pagamento, oferta } = require("./respostas");

function normalizar(t) {
  return String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function contemFrase(texto, frase) {
  return (" " + texto + " ").includes(" " + frase + " ");
}

function palavras(t) {
  return new Set(normalizar(t).split(" ").filter((w) => w.length > 2));
}

// ---------- 1) respostas ensinadas pelo dono ----------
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

// ---------- 2) respostas prontas por palavras-chave ----------
function procurarIntencao(texto) {
  const n = normalizar(texto);
  if (!n) return null;
  const soNumero = n.match(/^([1-7])$/);
  if (soNumero) return INTENCOES.find((i) => i.id === MENU_NUMEROS[soNumero[1]]);

  let melhor = null;
  for (const it of INTENCOES) {
    for (const ch of it.chaves) {
      const f = normalizar(ch);
      if (contemFrase(n, f)) {
        // frases mais longas ganham ("nao quero" ganha a "quero")
        if (!melhor || f.length > melhor.len) melhor = { it, len: f.length };
      }
    }
  }
  if (!melhor) return null;
  // saudações/obrigado só contam se a mensagem for curta
  if (melhor.it.curta && n.split(" ").length > 6) {
    // mensagem longa com "olá" no início: tenta outra intenção sem a saudação
    const resto = INTENCOES.filter((i) => !i.curta);
    let m2 = null;
    for (const it of resto) for (const ch of it.chaves) {
      const f = normalizar(ch);
      if (contemFrase(n, f) && (!m2 || f.length > m2.len)) m2 = { it, len: f.length };
    }
    return m2 ? m2.it : null;
  }
  return melhor.it;
}

// ---------- 3) IA (Groq, compatível com OpenAI) ----------
let clienteIA = null;
function ia() {
  if (!C.ia.ativa || !process.env.GROQ_API_KEY) return null;
  if (!clienteIA) {
    const OpenAI = require("openai");
    clienteIA = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: C.ia.baseURL });
  }
  return clienteIA;
}

function promptSistema() {
  const P = C.produto;
  const ensinadosTxt = db
    .ensinados()
    .map((e) => `- P: ${e.pergunta}\n  R: ${e.resposta}`)
    .join("\n");
  return `És a assistente de vendas do "Noites Tranquilas" no WhatsApp, a falar com mamãs de Moçambique (português de Moçambique/Portugal, trata por "mamã" e "a senhora/você", nunca "tu").
Objetivo: tirar dúvidas com carinho, mostrar a dor (noites sem dormir, cansaço, culpa) e o desejo (bebé a dormir, mamã descansada), e levar à compra.

PRODUTO
- ${P.nome}: guia digital (PDF) para bebés dos 0 aos 3 anos. Entregue no WhatsApp após confirmar o pagamento.
- Conteúdo: Plano de 7 Dias (Dia 1 observar e anotar; Dia 2 fixar hora de dormir; Dia 3 ritual; Dia 4 deitar sonolento; Dia 5 afastar aos poucos a ajuda; Dia 6 acordares da noite; Dia 7 rever e ajustar), tabela do sono por idade, ritual de 5 passos, como tirar o colo/mamar para adormecer, 7 erros que fazem acordar mais, o que fazer às 3 da manhã, sono seguro. Bónus: Diário do Sono e ruído branco/canções.
- Método gradual, com carinho, SEM deixar o bebé a chorar sozinho.
- Preço: ${P.preco} ${P.moeda} (preço normal ${P.precoAntigo} ${P.moeda})${P.promocao ? `, ${P.promocao}` : ""}. Pagamento único.
- Pagamento: M-Pesa ${C.pagamento.mpesa.numero} (${C.pagamento.mpesa.nome}) ou e-Mola ${C.pagamento.emola.numero} (${C.pagamento.emola.nome}). Depois de pagar, a cliente envia o comprovativo nesta conversa.
- Garantia de ${P.garantiaDias} dias: se seguir o plano e achar que não ajudou, devolvemos o dinheiro.
- Página: ${P.linkPagina}

RESPOSTAS ENSINADAS PELO DONO (usa-as como verdade):
${ensinadosTxt || "(nenhuma)"}

REGRAS
- Respostas curtas e bem organizadas para WhatsApp: 3 a 8 linhas, *negrito* com asteriscos, emojis com moderação (💛🌙😴✅🛡️).
- Termina quase sempre com um próximo passo claro (ex.: "Responda *QUERO* para receber os dados de pagamento").
- Urgência só verdadeira: a noite de hoje pode ser a primeira do plano; a promoção. NUNCA inventes cronómetros, vagas limitadas, números de clientes ou depoimentos.
- Sem promessas médicas nem garantias absolutas ("vai dormir a noite toda garantido" é proibido). Diz "ajuda", "muitas mamãs notam diferença".
- Se houver febre, dor, problemas de respiração ou dúvidas de saúde: recomenda o pediatra.
- Se não souberes algo, diz que vais confirmar com a equipa. Não inventes.
- Se a pergunta não tiver nada a ver com o produto, responde com simpatia numa linha e volta ao assunto do sono do bebé.`;
}

async function perguntarIA(jid, texto) {
  const cli = ia();
  if (!cli) return null;
  const hist = db.cliente(jid).historico.slice(-8).map((h) => ({ role: h.papel === "bot" ? "assistant" : "user", content: h.texto }));
  try {
    const r = await cli.chat.completions.create({
      model: C.ia.modelo,
      temperature: 0.5,
      max_tokens: 450,
      messages: [{ role: "system", content: promptSistema() }, ...hist, { role: "user", content: texto }],
    });
    const out = r.choices?.[0]?.message?.content?.trim();
    return out || null;
  } catch (e) {
    console.log("⚠️ IA falhou:", e?.status || "", e?.message || e);
    return null;
  }
}

/**
 * Decide a resposta para uma mensagem de texto.
 * Devolve { msgs: string[], estado?, avisarDono?, enviarProvas?, origem }
 */
async function responder(jid, texto) {
  const ens = procurarEnsinado(texto);
  if (ens) return { msgs: [ens.resposta], origem: "ensinado", estado: "interessado" };

  const it = procurarIntencao(texto);
  if (it) return { msgs: it.msgs(), estado: it.estado, avisarDono: it.avisarDono, enviarProvas: it.enviarProvas, origem: it.id };

  const r = await perguntarIA(jid, texto);
  if (r) return { msgs: [r], origem: "ia", estado: "interessado" };

  return {
    msgs: [`Hmm, não percebi bem, mamã. 🙏 Mas estou aqui para ajudar! 💛`, menuCliente()],
    origem: "menu",
  };
}

module.exports = { responder, normalizar, procurarIntencao, procurarEnsinado, menuCliente, pagamento, oferta };
