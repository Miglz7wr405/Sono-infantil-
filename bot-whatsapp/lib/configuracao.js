// Ecrãs de configuração no terminal (aparecem ao fazer npm start)
//  1) chave da IA  →  guardada em database/ia.json (não vai para o GitHub)
//  2) número do WhatsApp do bot  →  gera o código de pareamento
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const C = require("../config");

const FICHEIRO = path.join(__dirname, "..", "database", "ia.json");

const PROVEDORES = [
  { id: "gemini", nome: "Gemini (Google)", dica: "recomendado, grátis", link: "https://aistudio.google.com/apikey" },
  { id: "deepseek", nome: "DeepSeek", dica: "muito barato", link: "https://platform.deepseek.com/api_keys" },
  { id: "groq", nome: "Groq", dica: "grátis, mais simples", link: "https://console.groq.com/keys" },
];

function perguntar(texto) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((res) => rl.question(texto, (a) => { rl.close(); res(String(a || "").trim()); }));
}

function ecra(titulo, linhas = []) {
  const largura = 52;
  const linha = (t = "") => console.log("║ " + t.padEnd(largura - 4) + " ║");
  console.log("\n╔" + "═".repeat(largura - 2) + "╗");
  linha("🌙 BOT NOITES TRANQUILAS");
  linha(titulo);
  console.log("╠" + "═".repeat(largura - 2) + "╣");
  for (const l of linhas) linha(l);
  console.log("╚" + "═".repeat(largura - 2) + "╝");
}

function esconder(chave) {
  return chave.length <= 8 ? "••••" : chave.slice(0, 4) + "••••" + chave.slice(-4);
}

function lerGuardada() {
  try {
    return JSON.parse(fs.readFileSync(FICHEIRO, "utf8"));
  } catch {
    return null;
  }
}

function aplicar(dados) {
  if (!dados) return;
  if (dados.provedor) C.ia.provedor = dados.provedor;
  if (dados.chave !== undefined) C.ia.chave = dados.chave;
}

// ---------------------------------------------------------------- ecrã 1: chave da IA
async function ecraIA({ forcar = false } = {}) {
  if (process.env.IA_API_KEY && !forcar) return; // chave já vem do servidor
  const guardada = lerGuardada();
  if (guardada && !forcar) return aplicar(guardada);

  ecra("PASSO 1 de 2 — Chave da IA", [
    "A IA faz o bot responder como uma pessoa.",
    "",
    ...PROVEDORES.map((p, i) => `${i + 1}) ${p.nome} — ${p.dica}`),
    "",
    "Enter sem escrever nada = Gemini",
  ]);
  const escolha = await perguntar("👉 Escolha 1, 2 ou 3: ");
  const p = PROVEDORES[Number(escolha) - 1] || PROVEDORES[0];
  console.log(`\n✔ ${p.nome}. Crie a chave em: ${p.link}`);

  const ia = require("./ia");
  for (;;) {
    const chave = (await perguntar("🔑 Cole a chave da API (ou Enter para ligar SEM IA): ")).replace(/\s+/g, "");
    if (!chave) {
      guardar({ provedor: p.id, chave: "" });
      console.log("ℹ️  Sem IA: o bot usa as respostas prontas e as que ensinares. (Para pôr depois: npm run configurar)");
      return;
    }
    aplicar({ provedor: p.id, chave });
    ia.reiniciar();
    process.stdout.write("⏳ A testar a chave… ");
    const ok = await ia.conversar([{ role: "user", content: "Responde só: ok" }], { maxTokens: 20, temperatura: 0 });
    if (ok) {
      console.log("✅ funciona!");
      guardar({ provedor: p.id, chave });
      console.log(`💾 Chave guardada (${esconder(chave)}). Não volta a ser pedida.`);
      return;
    }
    const r = await perguntar("❌ A chave não funcionou. Tentar outra? (S = sim / G = guardar mesmo assim): ");
    if (/^g/i.test(r)) {
      guardar({ provedor: p.id, chave });
      return;
    }
  }
}

function guardar(dados) {
  fs.mkdirSync(path.dirname(FICHEIRO), { recursive: true });
  fs.writeFileSync(FICHEIRO, JSON.stringify(dados, null, 2), { mode: 0o600 });
  aplicar(dados);
}

// ---------------------------------------------------------------- ecrã 2: número do bot
async function ecraNumero() {
  ecra("PASSO 2 de 2 — Número do WhatsApp", [
    "Número do telemóvel onde o BOT vai funcionar,",
    "com 258 à frente, sem + nem espaços.",
    "",
    "Exemplo: 258841234567",
  ]);
  for (;;) {
    const numero = (await perguntar("📱 Número: ")).replace(/\D/g, "");
    if (numero.length >= 11 && numero.length <= 15) return numero;
    if (numero.length === 9) return "258" + numero; // escreveu sem o 258
    console.log("❌ Número inválido. Tente de novo (ex: 258841234567).");
  }
}

module.exports = { ecraIA, ecraNumero, ecra };
