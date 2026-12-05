// Base de dados simples em ficheiros JSON (pasta database/)
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "..", "database");
fs.mkdirSync(path.join(DIR, "provas"), { recursive: true });

function arquivo(nome) {
  return path.join(DIR, nome + ".json");
}

const cache = {};
function ler(nome, padrao) {
  if (cache[nome]) return cache[nome];
  try {
    cache[nome] = JSON.parse(fs.readFileSync(arquivo(nome), "utf8"));
  } catch {
    cache[nome] = padrao;
  }
  return cache[nome];
}

const pendentes = new Set();
function guardar(nome) {
  // escreve no máximo 1x por segundo por ficheiro
  if (pendentes.has(nome)) return;
  pendentes.add(nome);
  setTimeout(() => {
    pendentes.delete(nome);
    const tmp = arquivo(nome) + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(cache[nome], null, 2));
    fs.renameSync(tmp, arquivo(nome));
  }, 1000);
}

// ---------- clientes (estado de cada conversa) ----------
function cliente(jid) {
  const db = ler("clientes", {});
  if (!db[jid]) db[jid] = { jid, estado: "novo", criado: Date.now(), ultimaCliente: 0, ultimaBot: 0, seguimentos: 0, pausaAte: 0, historico: [] };
  return db[jid];
}
function atualizarCliente(jid, dados) {
  Object.assign(cliente(jid), dados);
  guardar("clientes");
}
function todosClientes() {
  return Object.values(ler("clientes", {}));
}
function addHistorico(jid, papel, texto) {
  const c = cliente(jid);
  c.historico.push({ papel, texto: String(texto).slice(0, 1200) });
  if (c.historico.length > 12) c.historico = c.historico.slice(-12);
  guardar("clientes");
}

// ---------- respostas ensinadas ----------
function ensinados() {
  return ler("ensinados", []);
}
function ensinar(pergunta, resposta) {
  const lista = ensinados();
  const i = lista.findIndex((x) => x.pergunta.toLowerCase() === pergunta.toLowerCase());
  if (i >= 0) lista[i].resposta = resposta;
  else lista.push({ pergunta, resposta });
  guardar("ensinados");
  return lista.length;
}
function esquecer(indice) {
  const lista = ensinados();
  if (indice < 1 || indice > lista.length) return null;
  const [r] = lista.splice(indice - 1, 1);
  guardar("ensinados");
  return r;
}

// ---------- configurações que o dono muda por comando ----------
function ajustes() {
  return ler("ajustes", { botLigado: true, seguimentoLigado: true });
}
function mudarAjuste(chave, valor) {
  ajustes()[chave] = valor;
  guardar("ajustes");
}

// ---------- contas de pagamento (comando .mpesa / .emola ou config.js) ----------
function contasPagamento() {
  const C = require("../config");
  const a = ajustes();
  return {
    mpesa: a.mpesa || C.pagamento.mpesa,
    emola: a.emola || C.pagamento.emola,
  };
}
function mudarConta(tipo, dados) {
  mudarAjuste(tipo, dados);
}

// ---------- provas (depoimentos REAIS: imagens, vídeos, áudios) ----------
function provas() {
  return ler("provas", []);
}
function addProva(p) {
  provas().push(p);
  guardar("provas");
}
function removerProva(indice) {
  const lista = provas();
  if (indice < 1 || indice > lista.length) return null;
  const [r] = lista.splice(indice - 1, 1);
  guardar("provas");
  try {
    if (r.ficheiro) fs.unlinkSync(path.join(DIR, "provas", r.ficheiro));
  } catch {}
  return r;
}

module.exports = {
  DIR, cliente, atualizarCliente, todosClientes, addHistorico,
  ensinados, ensinar, esquecer, ajustes, mudarAjuste, contasPagamento, mudarConta, provas, addProva, removerProva,
};
