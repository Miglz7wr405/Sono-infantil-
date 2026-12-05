// Ligação à IA (Gemini, DeepSeek ou Groq) — todas usam a API compatível com OpenAI
const C = require("../config");

const PROVEDORES = {
  gemini: { baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/", modelo: "gemini-2.5-flash" },
  deepseek: { baseURL: "https://api.deepseek.com", modelo: "deepseek-chat" },
  groq: { baseURL: "https://api.groq.com/openai/v1", modelo: "llama-3.3-70b-versatile" },
};

let cliente = null;
function configurada() {
  return Boolean(C.ia?.chave && PROVEDORES[C.ia.provedor]);
}

function obter() {
  if (!configurada()) return null;
  if (!cliente) {
    const OpenAI = require("openai");
    cliente = new OpenAI({ apiKey: C.ia.chave, baseURL: PROVEDORES[C.ia.provedor].baseURL, timeout: 25000, maxRetries: 1 });
  }
  return cliente;
}

function reiniciar() {
  cliente = null;
}

function modelo() {
  return C.ia.modelo || PROVEDORES[C.ia.provedor]?.modelo;
}

async function conversar(mensagens, { maxTokens = 400, temperatura = 0.6 } = {}) {
  const cli = obter();
  if (!cli) return null;
  try {
    const r = await cli.chat.completions.create({ model: modelo(), messages: mensagens, max_tokens: maxTokens, temperature: temperatura });
    return r.choices?.[0]?.message?.content?.trim() || null;
  } catch (e) {
    const s = e?.status;
    if (s === 400 || s === 401 || s === 403) console.log(`❌ IA: a ${C.ia.provedor} recusou o pedido — confirma a chave (para trocar: npm run configurar).`);
    else if (s === 402) console.log(`❌ IA: conta ${C.ia.provedor} sem saldo.`);
    else if (s === 429) console.log(`⚠️ IA: limite de pedidos atingido (${C.ia.provedor}). A usar respostas prontas.`);
    else console.log("⚠️ IA falhou:", s || "", e?.message || e);
    return null;
  }
}

module.exports = { reiniciar, configurada, conversar, modelo, PROVEDORES };
