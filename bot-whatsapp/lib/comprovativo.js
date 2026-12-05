// Confere comprovativos de M-Pesa / e-Mola antes de entregar o ebook sozinho
const crypto = require("crypto");
const C = require("../config");
const db = require("./db");
const ia = require("./ia");

const digitos = (t) => String(t || "").replace(/\D/g, "");
const semAcentos = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const configurado = (v) => v && !/X{3,}|NOME DO TITULAR/i.test(v);

// Mensagem de texto que parece uma confirmação de M-Pesa/e-Mola colada pela cliente
function pareceComprovativoTexto(texto) {
  const t = semAcentos(texto);
  return /(confirmad|transferiste|transferencia|id da transac|transacao|txn|referencia|enviaste|pagaste|recebeu)/.test(t) && /\d+([.,]\d+)?\s*(mt|mzn|meticais)/.test(t);
}

function lerTexto(texto) {
  const t = semAcentos(texto);
  // o 1º valor é o pago (o último costuma ser o saldo)
  const m = t.match(/(\d{1,3}(?:[ .]\d{3})*(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:mt|mzn|meticais)/);
  const valor = m ? Number(m[1].replace(/[ .](?=\d{3}\b)/g, "").replace(",", ".")) : null;
  const id =
    (String(texto).match(/confirmad[oa]?\s*[:.-]?\s*([A-Z0-9]{6,})/i) || [])[1] ||
    (String(texto).match(/(?:id|refer[eê]ncia|transa[cç][aã]o)[^:\n]{0,20}[:\s]\s*([A-Z0-9.]{6,})/i) || [])[1] ||
    null;
  return { valor, id: id && id.toUpperCase(), destinoTexto: texto };
}

function destinoBate(info) {
  const { mpesa, emola } = db.contasPagamento();
  const contas = [mpesa, emola].filter((c) => c && c.ativo !== false && configurado(c.numero));
  if (!contas.length) return true; // dados de pagamento ainda não preenchidos: não dá para conferir
  const tudo = `${info.destinoTexto || ""} ${info.destino_numero || ""} ${info.destino_nome || ""}`;
  const d = digitos(tudo);
  const n = semAcentos(tudo);
  return contas.some((c) => {
    const num = digitos(c.numero).slice(-9);
    const nome = semAcentos(c.nome).split(/\s+/).filter((w) => w.length > 2);
    return (num && d.includes(num)) || (configurado(c.nome) && nome.length && nome.every((w) => n.includes(w)));
  });
}

function jaUsado(chave) {
  if (!chave) return false;
  return (db.ajustes().comprovativosUsados || []).includes(chave);
}
function marcarUsado(chave) {
  if (!chave) return;
  const a = db.ajustes();
  const l = a.comprovativosUsados || [];
  l.push(chave);
  db.mudarAjuste("comprovativosUsados", l.slice(-5000));
}

// Lê a imagem com a IA (só Gemini tem visão entre os provedores suportados)
async function lerImagem(buffer, mime) {
  if (!ia.configurada() || C.ia.provedor !== "gemini") return null;
  const pedido = `Isto é uma imagem enviada por uma cliente como comprovativo de pagamento (M-Pesa ou e-Mola, Moçambique).
Responde APENAS com JSON, sem texto à volta:
{"comprovativo": true/false, "valor": número em MT ou null, "destino_numero": "número que recebeu" ou null, "destino_nome": "nome de quem recebeu" ou null, "id": "ID/referência da transação" ou null, "data": "data" ou null}
"comprovativo" só é true se for claramente um comprovativo/SMS de pagamento bem-sucedido.`;
  const out = await ia.conversar(
    [{ role: "user", content: [{ type: "text", text: pedido }, { type: "image_url", image_url: { url: `data:${mime || "image/jpeg"};base64,${buffer.toString("base64")}` } }] }],
    { maxTokens: 1500, temperatura: 0 }
  );
  if (!out) return null;
  try {
    return JSON.parse(out.replace(/```json|```/g, "").trim());
  } catch {
    return null;
  }
}

/**
 * Decide se entrega sozinho.
 * Devolve { entregar: bool, motivo: string, lido: bool, chave }
 */
async function analisar({ texto, buffer, mime }) {
  const preco = C.produto.preco;
  let info, chave, lido;

  if (buffer) {
    chave = "img:" + crypto.createHash("sha256").update(buffer).digest("hex");
    info = await lerImagem(buffer, mime);
    lido = Boolean(info);
    if (info?.id) chave = "id:" + String(info.id).toUpperCase();
  } else {
    info = lerTexto(texto);
    lido = true;
    chave = info.id ? "id:" + info.id : "txt:" + crypto.createHash("sha256").update(semAcentos(texto).replace(/\s+/g, " ")).digest("hex");
  }

  if (jaUsado(chave)) return { entregar: false, motivo: "este comprovativo já foi usado antes", lido, chave };
  if (!lido) return { entregar: true, motivo: "imagem não lida (sem Gemini) — confere tu", lido, chave };
  if (buffer && info.comprovativo === false) return { entregar: false, motivo: "a imagem não parece um comprovativo", lido, chave };
  if (info.valor == null) return { entregar: false, motivo: "não consegui ler o valor", lido, chave };
  if (Number(info.valor) < preco) return { entregar: false, motivo: `valor ${info.valor} MT é menor que ${preco} MT`, lido, chave };
  if (!destinoBate(info)) return { entregar: false, motivo: "o pagamento não foi para o teu número/nome", lido, chave };
  return { entregar: true, motivo: `valor ${info.valor} MT conferido`, lido, chave };
}

module.exports = { pareceComprovativoTexto, analisar, marcarUsado };
