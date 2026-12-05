// =====================================================================
//  BOT NOITES TRANQUILAS — atendimento automático no privado do WhatsApp
//  Liga-se por CÓDIGO DE PAREAMENTO (como o WhatsApp Web), igual ao BotCleiton.
//  Iniciar:  npm install  →  npm start
// =====================================================================

const fs = require("fs");
const path = require("path");
const readline = require("readline");
const pino = require("pino");
const NodeCache = require("node-cache");
const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  DisconnectReason,
  Browsers,
  downloadMediaMessage,
} = require("@whiskeysockets/baileys");

const C = require("./config");
const db = require("./lib/db");
const cerebro = require("./lib/cerebro");
const comprovativo = require("./lib/comprovativo");
const { SEGUIMENTOS, menuCliente } = require("./lib/respostas");

const logger = pino({ level: "silent" });
// Dono: definido ao iniciar (node index.js) ou com .dono — guardado em database/ajustes.json
const configurado = (n) => n && !/X/i.test(n);
function donoNumero() {
  const n = db.ajustes().dono || C.dono;
  return configurado(n) ? String(n).replace(/\D/g, "") : "";
}
function donoJid() {
  return donoNumero() ? `${donoNumero()}@s.whatsapp.net` : "";
}
// a mensagem veio do dono? (número normal ou o LID que o WhatsApp usa agora)
function eDonoMsg(m) {
  if (m.key.fromMe || !donoNumero()) return false;
  const lid = (m.key.remoteJid || "").endsWith("@lid") ? m.key.remoteJid.split("@")[0] : "";
  if (numeroDe(m.key) === donoNumero()) {
    if (lid && db.ajustes().donoLid !== lid) db.mudarAjuste("donoLid", lid);
    return true;
  }
  return Boolean(lid && db.ajustes().donoLid === lid);
}

let sock = null;
const msgRetryCounterCache = new NodeCache();
let inicioConexao = 0;
let tentativas = 0;
let ligado = false;
let caiuEm = 0;
let jaAvisouLigado = false;
let timerReligar = null;

// Religa sempre, para sempre (o bot tem de ficar 24h ligado)
function religar(ms) {
  if (timerReligar) return;
  timerReligar = setTimeout(async () => {
    timerReligar = null;
    try {
      if (sock) { sock.ev.removeAllListeners(); sock.end?.(undefined); }
    } catch {}
    try {
      await ligar();
    } catch (e) {
      console.log("⚠️ Falhou a religar:", e?.message || e, "— nova tentativa em 15s");
      religar(15000);
    }
  }, ms);
}

// Vigia: se ficar mais de 3 min sem ligação, força nova ligação
setInterval(() => {
  if (!ligado && caiuEm && Date.now() - caiuEm > 3 * 60000 && !timerReligar) {
    console.log("🩺 Sem ligação há 3 min — a forçar nova ligação…");
    religar(1000);
  }
}, 60000);
const enviadosPeloBot = new Set(); // ids das mensagens que o próprio bot enviou

// ---------------------------------------------------------------- utilidades
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const aleatorio = (a, b) => a + Math.floor(Math.random() * (b - a));

function numeroDe(key) {
  const j = key.remoteJidAlt || key.senderPn || key.remoteJid || "";
  return j.split("@")[0].split(":")[0];
}

function textoDe(m) {
  const msg = m.message || {};
  const inner = msg.ephemeralMessage?.message || msg.viewOnceMessage?.message || msg;
  return (
    inner.conversation ||
    inner.extendedTextMessage?.text ||
    inner.imageMessage?.caption ||
    inner.videoMessage?.caption ||
    inner.documentMessage?.caption ||
    inner.buttonsResponseMessage?.selectedDisplayText ||
    inner.listResponseMessage?.title ||
    ""
  ).trim();
}

function tipoDe(m) {
  const msg = m.message || {};
  const inner = msg.ephemeralMessage?.message || msg.viewOnceMessage?.message || msg;
  if (inner.imageMessage) return "imagem";
  if (inner.videoMessage) return "video";
  if (inner.audioMessage) return "audio";
  if (inner.documentMessage) return "documento";
  if (inner.stickerMessage) return "sticker";
  return "texto";
}

function ePrivado(jid) {
  return jid && !jid.endsWith("@g.us") && !jid.endsWith("@broadcast") && !jid.endsWith("@newsletter");
}

// Envia com "a escrever…" para parecer humano
async function enviar(jid, conteudo, { digitar = true } = {}) {
  try {
    if (digitar && typeof conteudo.text === "string") {
      await sock.presenceSubscribe(jid).catch(() => {});
      await sock.sendPresenceUpdate("composing", jid).catch(() => {});
      const ms = Math.min(C.digitarMs.max, C.digitarMs.min + conteudo.text.length * 12);
      await esperar(aleatorio(C.digitarMs.min, Math.max(C.digitarMs.min + 1, ms)));
      await sock.sendPresenceUpdate("paused", jid).catch(() => {});
    }
    const r = await sock.sendMessage(jid, conteudo);
    if (jid !== donoJid()) console.log(`   💬 respondi: ${(conteudo.text || conteudo.caption || "[ficheiro]").split("\n")[0].slice(0, 60)}`);
    if (r?.key?.id) {
      enviadosPeloBot.add(r.key.id);
      if (enviadosPeloBot.size > 5000) enviadosPeloBot.delete(enviadosPeloBot.values().next().value);
    }
    if (conteudo.text && jid !== donoJid()) db.addHistorico(jid, "bot", conteudo.text);
    return r;
  } catch (e) {
    console.log("⚠️ Falha a enviar para", jid, e?.message || e);
  }
}

async function enviarVarias(jid, msgs) {
  for (const t of msgs) if (t) await enviar(jid, { text: t });
  db.atualizarCliente(jid, { ultimaBot: Date.now() });
}

async function avisarDono(texto) {
  if (!donoJid()) return console.log("ℹ️  (sem dono definido) " + texto.split("\n")[0]);
  await enviar(donoJid(), { text: texto }, { digitar: false });
}

// ---------------------------------------------------------------- vídeo e depoimentos
const cacheMidia = new Map();
function lerMidia(f) {
  if (!cacheMidia.has(f)) cacheMidia.set(f, fs.readFileSync(f));
  return cacheMidia.get(f);
}

async function enviarVideoApresentacao(jid) {
  const f = path.resolve(__dirname, C.videoApresentacao || "");
  if (!C.videoApresentacao || !fs.existsSync(f)) return false;
  await enviar(jid, { video: lerMidia(f), mimetype: "video/mp4", caption: "🌙 Noites Tranquilas — o plano em 50 segundos" }, { digitar: false });
  return true;
}

// Depoimentos REAIS: ficheiros na pasta config.pastaDepoimentos + os guardados com .addprova
function listarDepoimentos() {
  const lista = [];
  const pasta = path.resolve(__dirname, C.pastaDepoimentos || "");
  if (C.pastaDepoimentos && fs.existsSync(pasta)) {
    for (const nome of fs.readdirSync(pasta).sort()) {
      const ext = path.extname(nome).toLowerCase();
      const tipo = [".mp4", ".mov", ".3gp"].includes(ext) ? "video" : [".jpg", ".jpeg", ".png", ".webp"].includes(ext) ? "imagem" : [".ogg", ".opus", ".mp3", ".m4a"].includes(ext) ? "audio" : null;
      if (tipo) lista.push({ tipo, caminho: path.join(pasta, nome), legenda: path.basename(nome, ext).replace(/[-_]+/g, " ").replace(/^\d+\s*/, "") });
    }
  }
  for (const p of db.provas()) {
    lista.push({ tipo: p.tipo, caminho: p.ficheiro ? path.join(db.DIR, "provas", p.ficheiro) : null, legenda: p.legenda, texto: p.texto });
  }
  return lista;
}

async function enviarDepoimentos(jid, quantos) {
  const c = db.cliente(jid);
  const todos = listarDepoimentos();
  if (!todos.length) return 0;
  // não repetir o mesmo depoimento à mesma cliente
  const vistos = new Set(c.depoimentosVistos || []);
  let escolha = todos.filter((d) => !vistos.has(d.caminho || d.texto));
  if (!escolha.length) escolha = todos;
  escolha = escolha.sort(() => Math.random() - 0.5).slice(0, quantos);
  for (const d of escolha) {
    if (d.caminho && fs.existsSync(d.caminho)) {
      const buf = lerMidia(d.caminho);
      const legenda = d.legenda ? `💬 ${d.legenda}` : "";
      if (d.tipo === "video") await enviar(jid, { video: buf, mimetype: "video/mp4", caption: legenda }, { digitar: false });
      else if (d.tipo === "imagem") await enviar(jid, { image: buf, caption: legenda }, { digitar: false });
      else if (d.tipo === "audio") await enviar(jid, { audio: buf, mimetype: "audio/ogg; codecs=opus", ptt: true }, { digitar: false });
    } else if (d.texto) {
      await enviar(jid, { text: `💬 “${d.texto}”` });
    }
    vistos.add(d.caminho || d.texto);
    await esperar(aleatorio(800, 1600));
  }
  db.atualizarCliente(jid, { depoimentosVistos: [...vistos] });
  return escolha.length;
}

// Executa uma resposta completa: textos → vídeo/depoimentos → textos finais
async function executar(jid, res) {
  await enviarVarias(jid, res.msgs || []);
  let enviouMidia = false;
  if (res.depoimentos) enviouMidia = (await enviarDepoimentos(jid, res.depoimentos)) > 0;
  if (res.video === true || (res.video === "seNaoHouverDepoimentos" && !enviouMidia)) {
    enviouMidia = (await enviarVideoApresentacao(jid)) || enviouMidia;
  }
  if (res.depoimentos && !enviouMidia && res.origem === "depoimentos") {
    await enviarVarias(jid, [`Ainda estamos a juntar os vídeos das mamãs 🙏\nMas a mamã está protegida: *${C.produto.garantiaDias} dias de garantia* 🛡️`]);
  }
  await enviarVarias(jid, res.depois || []);
}

// ---------------------------------------------------------------- entrega
async function entregar(jidCliente) {
  const c = db.cliente(jidCliente);
  const ficheiro = path.resolve(__dirname, C.produto.ficheiroEbook);
  if (!fs.existsSync(ficheiro)) {
    return `❌ Não encontrei o ebook em ${C.produto.ficheiroEbook}. Coloca o PDF nessa pasta (ou muda o caminho no config.js).`;
  }
  await enviar(jidCliente, { text: `✅ *Pagamento verificado, está tudo ok!* 🎉\nObrigada, mamã 💛 Aqui está o seu guia 👇` });
  await enviar(jidCliente, { document: lerMidia(ficheiro), mimetype: "application/pdf", fileName: "Noites Tranquilas - Plano de 7 Dias.pdf" }, { digitar: false });
  await enviar(jidCliente, { text: `📌 *Hoje à noite:* comece pelo *Dia 1* — só observar e anotar.\n💬 Qualquer dúvida nos 7 dias, escreva-me aqui 🌙` });
  db.atualizarCliente(jidCliente, { estado: "cliente", entregueEm: Date.now() });
  return `✅ Guia entregue a ${c.numero || jidCliente}.`;
}

// ---------------------------------------------------------------- comandos do dono
function acharCliente(arg) {
  const n = String(arg || "").replace(/\D/g, "");
  if (!n) return null;
  const c = db.todosClientes().find((x) => (x.numero || "").endsWith(n) || x.jid.startsWith(n));
  return c ? c.jid : `${n}@s.whatsapp.net`;
}

// =================== COMANDOS (pasta comandos/, igual ao BotCleiton) ===================
// Cada ficheiro: module.exports = { comando: ["nome"], categoria, uso, descricao, run: async (sock, msg, args, ctx) => {} }
// Para criar um comando novo basta pôr um ficheiro .js na pasta comandos/ e reiniciar.
const PASTA_COMANDOS = path.join(__dirname, "comandos");
let comandosCarregados = {};
let listaComandos = [];
function carregarComandos() {
  comandosCarregados = {};
  listaComandos = [];
  if (!fs.existsSync(PASTA_COMANDOS)) return console.log("📁 Pasta comandos/ não encontrada");
  const ficheiros = fs.readdirSync(PASTA_COMANDOS).filter((f) => f.endsWith(".js"));
  for (const f of ficheiros) {
    try {
      const caminho = path.join(PASTA_COMANDOS, f);
      delete require.cache[require.resolve(caminho)];
      const cmd = require(caminho);
      const nomes = [].concat(cmd.comando || cmd.name || cmd.nome || f.replace(".js", ""));
      cmd.comando = nomes;
      for (const n of nomes) comandosCarregados[String(n).toLowerCase()] = cmd;
      listaComandos.push(cmd);
    } catch (e) {
      console.log(`❌ Erro ao carregar comando ${f}:`, e.message);
    }
  }
  console.log(`✅ ${listaComandos.length}/${ficheiros.length} comandos carregados`);
}
carregarComandos();

async function comandoDono(m, texto, jidConversa) {
  const args = texto.slice(C.prefixo.length).trim().split(/\s+/);
  const cmd = (args.shift() || "").toLowerCase();
  const arg = args.join(" ").trim();
  const meu = (sock.user?.id || "").split(":")[0].split("@")[0];
  const meuLid = (sock.user?.lid || "").split(":")[0].split("@")[0];
  const base = jidConversa.split("@")[0];
  const naConversaDeCliente = jidConversa !== donoJid() && base !== meu && base !== meuLid && !eDonoMsg(m) && base !== db.ajustes().donoLid;
  // dentro da conversa de uma cliente a resposta do comando vai para o dono (a cliente não vê)
  const responderA = naConversaDeCliente ? donoJid() || `${meu}@s.whatsapp.net` : jidConversa;
  const r = (t) => enviar(responderA, { text: t }, { digitar: false });

  if (cmd === "recarregar") {
    carregarComandos();
    return r(`🔄 ${listaComandos.length} comandos recarregados.`);
  }
  const comando = comandosCarregados[cmd];
  if (!comando) return r(`❓ Comando *${C.prefixo}${cmd}* não existe. Escreve ${C.prefixo}menu`);
  console.log(`👑 comando ${C.prefixo}${cmd} ${arg}`);
  const ctx = {
    from: jidConversa, jidConversa, naConversaDeCliente, cmd, arg, r, C, db, cerebro, logger, downloadMediaMessage,
    entregar, acharCliente, enviar, donoNumero, todosComandos: () => listaComandos,
  };
  try {
    await comando.run(sock, m, args, ctx);
  } catch (e) {
    await r(`❌ Erro no comando ${cmd}: ${e?.message || e}`);
  }
}

// ---------------------------------------------------------------- atendimento
// Junta mensagens seguidas da mesma cliente (ex.: "olá" + "quanto custa?")
const buffers = new Map();
const filas = new Map();

function naFila(jid, fn) {
  const anterior = filas.get(jid) || Promise.resolve();
  const p = anterior.then(fn).catch((e) => console.log("⚠️ Erro a atender", jid, e?.message || e));
  filas.set(jid, p);
  p.finally(() => { if (filas.get(jid) === p) filas.delete(jid); });
}

function agendarResposta(jid, texto) {
  const b = buffers.get(jid) || { textos: [], timer: null };
  b.textos.push(texto);
  clearTimeout(b.timer);
  b.timer = setTimeout(() => {
    buffers.delete(jid);
    const junto = b.textos.join("\n");
    naFila(jid, () => atenderTexto(jid, junto));
  }, C.juntarMensagensMs || 2500);
  buffers.set(jid, b);
}

async function atenderTexto(jid, texto) {
  const c = db.cliente(jid);
  const res = await cerebro.responder(c, texto);

  // Cliente que já comprou: não voltar a vender
  if (c.estado === "cliente" && ["preco", "comprar", "caro", "saudacao", "pensar"].includes(res.origem)) {
    await enviarVarias(jid, [`Olá de novo, mamã! 💛\nComo estão a correr as noites com o plano? 🌙`]);
    return;
  }

  await executar(jid, res);

  const novo = { aguarda: res.aguarda || null };
  const fase = { novo: 0, parou: 0, interessado: 1, aguardando_pagamento: 2, comprovativo: 3, cliente: 4 };
  if (res.estado === "parou") novo.estado = "parou";
  else if (res.estado && (fase[res.estado] ?? 0) > (fase[c.estado] ?? 0)) novo.estado = res.estado;
  db.atualizarCliente(jid, novo);

  if (res.avisarDono) {
    await avisarDono(
      res.origem === "comprovativo"
        ? `🧾 *Cliente diz que pagou*\n📱 wa.me/${c.numero}\n💬 "${texto.slice(0, 200)}"\n\nConfirma no M-Pesa/e-Mola e responde:\n${C.prefixo}entregar ${c.numero}`
        : `🙋‍♀️ *Cliente precisa de ti*\n📱 wa.me/${c.numero}\n💬 "${texto.slice(0, 200)}"\n\nQuando lhe responderes, o bot cala-se nessa conversa.`
    );
  }
}

// ---------------------------------------------------------------- comprovativo → entrega automática
async function atenderComprovativo(m, jid, { texto, buffer, mime, semLeitura }) {
  const c = db.cliente(jid);
  db.atualizarCliente(jid, { estado: "comprovativo", aguarda: null });
  await enviar(jid, { text: `📩 *Comprovativo recebido!* 🙏\n⏳ Aguarde um momento, estamos a *verificar* o seu pagamento.\n✅ Assim que estiver tudo ok, enviamos o seu guia *aqui* 💛` });

  let analise;
  if (!C.entregaAutomatica) analise = { entregar: false, motivo: "entrega automática desligada" };
  else if (semLeitura) analise = { entregar: true, motivo: "ficheiro não lido automaticamente — confere tu", lido: false, chave: null };
  else analise = await comprovativo.analisar({ texto, buffer, mime });

  if (donoJid()) await sock.sendMessage(donoJid(), { forward: m }).catch(() => {});

  if (analise.entregar) {
    const r = await entregar(jid);
    if (r.startsWith("✅")) {
      comprovativo.marcarUsado(analise.chave);
      await avisarDono(`💰 *VENDA!* Guia entregue automaticamente\n📱 wa.me/${c.numero}\n🔎 ${analise.motivo}\n\n${analise.lido === false ? "⚠️ Confere o comprovativo acima no M-Pesa/e-Mola." : "Confere no M-Pesa/e-Mola quando puderes."}`);
    } else {
      await enviarVarias(jid, [`⏳ Estamos só a confirmar, mamã — o guia chega aqui em instantes 💛`]);
      await avisarDono(`⚠️ *Não consegui entregar sozinho*\n📱 wa.me/${c.numero}\n${r}`);
    }
    return;
  }

  await avisarDono(`🧾 *COMPROVATIVO PARA VERIFICAR*\n📱 wa.me/${c.numero}\n${C.entregaAutomatica ? `❗ ${analise.motivo}\n` : ""}\nConfere no M-Pesa/e-Mola. Se estiver tudo ok, responde:\n${C.prefixo}entregar ${c.numero}`);
}

async function atenderMidia(m, jid, tipo) {
  const c = db.cliente(jid);
  if (tipo === "imagem" || tipo === "documento") {
    if (c.estado === "cliente") return enviarVarias(jid, [`Recebido, mamã! 💛 Qualquer dúvida sobre o plano, escreva-me aqui 🌙`]);
    let buffer = null, mime = null;
    try {
      buffer = await downloadMediaMessage(m, "buffer", {}, { logger, reuploadRequest: sock.updateMediaMessage });
      const inner = m.message.ephemeralMessage?.message || m.message;
      mime = inner.imageMessage?.mimetype || inner.documentMessage?.mimetype || "image/jpeg";
      if (!/^image\//.test(mime)) buffer = mime === "application/pdf" ? buffer : null;
    } catch {}
    return atenderComprovativo(m, jid, { buffer: buffer && /^image\//.test(mime) ? buffer : null, mime, semLeitura: !buffer || !/^image\//.test(mime) });
  }
  if (tipo === "audio") {
    return enviarVarias(jid, [`🎧 Mamã, por aqui não consigo ouvir áudios 🙏\nPode escrever a sua dúvida?`, menuCliente()]);
  }
  if (tipo === "video") {
    return enviarVarias(jid, [`Recebido! 💛 Se tiver alguma dúvida, escreva-me aqui.`]);
  }
}

async function processar(m, tipoUpsert) {
  const jid = m.key.remoteJid;
  if (!ePrivado(jid)) return;
  const numero = numeroDe(m.key);
  if (!m.message) {
    if (!m.key.fromMe && m.messageStubType) console.log(`⚠️ Mensagem de ${numero} chegou encriptada (o WhatsApp ainda está a sincronizar). Manda outra mensagem daqui a 1 minuto.`);
    return;
  }
  if (m.message.protocolMessage || m.message.reactionMessage || m.message.senderKeyDistributionMessage && Object.keys(m.message).length === 1) return;

  const texto = textoDe(m);
  const tipo = tipoDe(m);

  // ignora mensagens antigas (de antes de ligar o bot)
  const t = m.messageTimestamp;
  const ts = Number(t?.low ?? t?.toNumber?.() ?? t ?? 0) * 1000;
  if (tipoUpsert === "append" && ts && ts < inicioConexao - 2 * 60000) return;
  if (ts && ts < inicioConexao - 10 * 60000) return;

  if (!m.key.fromMe) console.log(`📩 ${m.pushName || ""} (${numero}): ${texto || "[" + tipo + "]"}`);
  const eDono = eDonoMsg(m);

  // ------ mensagens enviadas a partir do telemóvel do bot ------
  if (m.key.fromMe) {
    if (enviadosPeloBot.has(m.key.id)) return; // foi o próprio bot
    if (texto.startsWith(C.prefixo)) return comandoDono(m, texto, jid);
    // o dono escreveu manualmente a uma cliente → bot pausa nessa conversa
    db.atualizarCliente(jid, { pausaAte: Date.now() + C.pausaQuandoDonoFalaMin * 60000, ultimaBot: Date.now() });
    return;
  }

  // ------ dono a falar com o bot pelo número pessoal ------
  if (eDono) {
    if (texto.startsWith(C.prefixo)) return comandoDono(m, texto, jid);
    if (!texto) return;
    // fala normal: a IA percebe o que queres e executa o comando
    const pedido = await cerebro.interpretarDono(texto, listaComandos, C.prefixo);
    if (!pedido) return enviar(jid, { text: `👋 Olá, chefe! Escreve *${C.prefixo}menu* para veres os comandos.\n(Com a chave da IA ligada, podes pedir em palavras normais.)` }, { digitar: false });
    if (pedido.comando && comandosCarregados[pedido.comando]) {
      await enviar(jid, { text: `🤖 ${pedido.resposta || "Feito!"}\n▸ ${C.prefixo}${pedido.comando} ${pedido.args || ""}`.trim() }, { digitar: false });
      return comandoDono(m, `${C.prefixo}${pedido.comando} ${pedido.args || ""}`.trim(), jid);
    }
    return enviar(jid, { text: `🤖 ${pedido.resposta || `Não percebi. Escreve ${C.prefixo}menu`}` }, { digitar: false });
  }

  // ------ cliente ------
  const c = db.cliente(jid);
  db.atualizarCliente(jid, { numero, nome: m.pushName || c.nome, ultimaCliente: Date.now(), seguimentos: 0 });
  if (texto) db.addHistorico(jid, "cliente", texto);

  if (!db.ajustes().botLigado) return console.log("   ⏸️ bot desligado (.bot on para ligar)");
  if (c.pausaAte && Date.now() < c.pausaAte) return console.log("   ⏸️ conversa em pausa (respondeste à mão). .retomar para voltar");
  if (c.estado === "parou" && !/^(ola|oi|bom dia|boa tarde|boa noite)/.test(cerebro.normalizar(texto))) return;
  if (c.estado === "parou") db.atualizarCliente(jid, { estado: "novo" });

  if (tipo !== "texto" && tipo !== "sticker") return naFila(jid, () => atenderMidia(m, jid, tipo));
  if (!texto) return;
  if (c.estado !== "cliente" && comprovativo.pareceComprovativoTexto(texto)) return naFila(jid, () => atenderComprovativo(m, jid, { texto }));
  agendarResposta(jid, texto);
}

// ---------------------------------------------------------------- seguimento
function horaMaputo() {
  return Number(new Date().toLocaleString("en-GB", { timeZone: "Africa/Maputo", hour: "2-digit", hour12: false }));
}

async function cicloSeguimento() {
  if (!sock || !db.ajustes().seguimentoLigado || !db.ajustes().botLigado) return;
  const h = horaMaputo();
  if (h < C.horarioSeguimento.de || h >= C.horarioSeguimento.ate) return; // não incomodar à noite
  const agora = Date.now();
  for (const c of db.todosClientes()) {
    if (!["interessado", "aguardando_pagamento"].includes(c.estado)) continue;
    if (c.jid.startsWith("teste")) continue;
    if (c.pausaAte && agora < c.pausaAte) continue;
    const i = c.seguimentos || 0;
    if (i >= SEGUIMENTOS.length || i >= C.seguimentoMinutos.length) continue;
    if (!c.ultimaCliente || c.ultimaBot < c.ultimaCliente) continue; // ainda à espera de resposta do bot
    if (agora - c.ultimaCliente < C.seguimentoMinutos[i] * 60000) continue;
    db.atualizarCliente(c.jid, { seguimentos: i + 1 });
    const seg = SEGUIMENTOS[i];
    naFila(c.jid, () => executar(c.jid, { msgs: seg.msgs(), video: seg.video, depoimentos: seg.depoimentos, depois: seg.depois ? seg.depois() : [] }));
    db.atualizarCliente(c.jid, { aguarda: i === 2 ? null : "quero" });
    await esperar(aleatorio(3000, 8000)); // espaça os envios
  }
}
setInterval(() => cicloSeguimento().catch(() => {}), 60 * 1000);

// ---------------------------------------------------------------- ligação (igual ao BotCleiton)
// =================== PEDIR CÓDIGO DE PAREAMENTO (igual ao BotCleiton) ===================
async function requestPairingCode(sock) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    console.log("📱 Digite o número com DDI (ex: 258879468903):");
    rl.question("", (answer) => {
      rl.close();
      const cleanNumber = answer.trim().replace(/\D/g, "");
      if (cleanNumber.length < 10) {
        console.log("❌ Número inválido.");
        process.exit(1);
      }
      console.log("🔐 Solicitando código de pareamento...");
      sock.requestPairingCode(cleanNumber).then((code) => {
        console.log(`✅ Código de pareamento: ${code}`);
        resolve(code);
      }).catch((err) => {
        console.log("❌ Erro ao solicitar código:", err.message);
        process.exit(1);
      });
    });
  });
}

async function ligar() {
  console.log("🚀 Iniciando a conexão...");
  const { state, saveCreds } = await useMultiFileAuthState(path.join(__dirname, "auth"));
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: undefined }));

  // mesma configuração de sessão do BotCleiton
  sock = makeWASocket({
    version,
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
    logger,
    printQRInTerminal: false,
    browser: Browsers.macOS("Chrome"),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    connectTimeoutMs: 60000,
    keepAliveIntervalMs: 30000,
    emitOwnEvents: false,
    retryRequestDelayMs: 2000,
    maxRetries: 3,
    fireInitQueries: false,
    generateHighQualityLinkPreview: false,
    getMessage: async () => undefined,
    shouldSyncHistoryMessage: () => false,
    msgRetryCounterCache,
  });

  if (!state.creds.registered) {
    await requestPairingCode(sock);
  }

  sock.ev.on("creds.update", saveCreds);

  const este = sock;
  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (este !== sock) return; // evento de um socket antigo
    if (connection === "open") {
      const caiuHa = caiuEm ? Math.round((Date.now() - caiuEm) / 1000) : 0;
      tentativas = 0;
      caiuEm = 0;
      ligado = true;
      inicioConexao = Date.now();
      console.log("✅ Conectado com sucesso via pareamento!");
      console.log(`✅ Bot ligado como ${sock.user?.id?.split(":")[0]} — a atender no privado 24h 🌙`);
      if (!jaAvisouLigado) {
        jaAvisouLigado = true;
        avisarDono(`🤖 Bot Noites Tranquilas ligado! Já te reconheço como dono 👑 Escreve *${C.prefixo}menu* para veres os comandos.`).catch(() => {});
      } else if (caiuHa > 120) {
        avisarDono(`🔄 O bot esteve desligado ${Math.round(caiuHa / 60)} min e já voltou sozinho ✅`).catch(() => {});
      }
    }
    if (connection === "close") {
      ligado = false;
      if (!caiuEm) caiuEm = Date.now();
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log("🚪 O WhatsApp terminou a sessão (alguém removeu o aparelho em Dispositivos ligados).");
        console.log("👉 Apague a pasta auth/ e corra node index.js para gerar outro código.");
        return;
      }
      if (code === DisconnectReason.connectionReplaced) {
        console.log("⚠️ Há OUTRA cópia do bot ligada com a mesma sessão (outro servidor/PC/terminal).");
        console.log("👉 Deixe o bot ligado só num sítio. A tentar de novo em 60s…");
        return religar(60000);
      }
      if (code === DisconnectReason.restartRequired) return religar(1000); // normal depois do pareamento
      tentativas++;
      const espera = Math.min(30000, 2000 * tentativas);
      console.log(`🔌 Ligação caiu (${code || "?"}). A religar em ${espera / 1000}s… (o bot volta sozinho)`);
      religar(espera);
    }
  });

  sock.ev.on("messages.upsert", ({ messages, type }) => {
    if (type !== "notify" && type !== "append") return;
    for (const m of messages) processar(m, type).catch((e) => console.log("⚠️ Erro ao tratar mensagem:", e?.message || e));
  });
}

process.on("unhandledRejection", (e) => {
  if (/Bad MAC|decrypt/i.test(e?.message || "")) return;
  console.log("⚠️ Promise rejeitada:", e?.message || e);
});
process.on("uncaughtException", (e) => {
  if (/Bad MAC|decrypt/i.test(e?.message || "")) return;
  console.log("⚠️ Erro:", e?.message || e);
});

// =================== INICIAR BOT ===================
const ia = require("./lib/ia");
const configuracao = require("./lib/configuracao");

(async () => {
  console.log("🤖 Iniciando bot WhatsApp (Código de Pareamento)...");
  // chave da IA: pedida só na 1ª vez (ou com: node index.js --configurar)
  await configuracao.pedirChaveIA({ forcar: process.argv.includes("--configurar") });
  if (!donoNumero()) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const n = await new Promise((resolve) => {
      console.log("👑 Digite o SEU número (dono) com DDI (ex: 258879468903):");
      rl.question("", (a) => { rl.close(); resolve(a.trim().replace(/\D/g, "")); });
    });
    if (n.length >= 11) { db.mudarAjuste("dono", n); console.log(`✅ Dono: +${n} — manda .menu desse número para veres os comandos.`); }
    else console.log("⚠️ Sem dono. Depois manda do telemóvel do bot: .dono 258XXXXXXXXX");
  } else console.log(`👑 Dono: +${donoNumero()}`);
  console.log(ia.configurada() ? `🧠 IA ativa: ${C.ia.provedor} (${ia.modelo()})` : "ℹ️  IA desligada: o bot usa as respostas prontas e as ensinadas.");
  try {
    await ligar();
  } catch (e) {
    console.log("💥 Falha ao ligar:", e?.message || e, "— nova tentativa em 10s");
    religar(10000);
  }
  // Alguns servidores (Render, Railway, Koyeb…) precisam de uma porta aberta para não desligarem a app
  if (process.env.PORT) {
    require("http").createServer((q, r) => { r.writeHead(200); r.end(ligado ? "bot ligado" : "a ligar"); }).listen(process.env.PORT);
    console.log(`🌐 Porta ${process.env.PORT} aberta (verificação do servidor)`);
  }
})().catch((err) => {
  console.log("💥 Falha crítica no bot:", err?.message || err);
  religar(10000);
});
