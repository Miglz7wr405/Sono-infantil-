// Chave da IA (Gemini ou DeepSeek): pedida no terminal só na 1ª vez
// e guardada em database/ia.json. Para trocar: node index.js --configurar
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const C = require("../config");

const FICHEIRO = path.join(__dirname, "..", "database", "ia.json");

function perguntar(texto) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    console.log(texto);
    rl.question("", (answer) => { rl.close(); resolve(String(answer || "").trim()); });
  });
}

function aplicar(d) {
  if (!d) return;
  if (d.provedor) C.ia.provedor = d.provedor;
  if (d.chave !== undefined) C.ia.chave = d.chave;
}

function guardar(d) {
  fs.mkdirSync(path.dirname(FICHEIRO), { recursive: true });
  fs.writeFileSync(FICHEIRO, JSON.stringify(d, null, 2), { mode: 0o600 });
  aplicar(d);
}

async function pedirChaveIA({ forcar = false } = {}) {
  if (process.env.IA_API_KEY && !forcar) return;
  if (!forcar) {
    try {
      return aplicar(JSON.parse(fs.readFileSync(FICHEIRO, "utf8")));
    } catch {}
  }

  const escolha = await perguntar("🧠 Qual IA? Digite 1 = Gemini | 2 = DeepSeek:");
  const provedor = escolha === "2" ? "deepseek" : "gemini";
  const chave = (await perguntar(`🔑 Cole a chave da API ${provedor === "gemini" ? "Gemini" : "DeepSeek"} (Enter = sem IA):`)).replace(/\s+/g, "");
  guardar({ provedor, chave });
  console.log(chave ? "✅ Chave guardada." : "ℹ️  Sem IA. Para pôr depois: node index.js --configurar");
}

module.exports = { pedirChaveIA };
