// =====================================================================
//  BOT NOITES TRANQUILAS — atendimento automático no privado do WhatsApp
//  Liga-se por CÓDIGO DE PAREAMENTO (como o WhatsApp Web), igual ao BotCleiton.
//  Iniciar:  npm install  →  npm start
// =====================================================================

const fs = require("fs");
const path = require("path");
const readline = require("readline");
const pino = require("pino");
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
const { SEGUIMENTOS, menuCliente } = require("./lib/respostas");

const logger = pino({ level: "silent" });
const DONO_JID = `${C.dono}@s.whatsapp.net`;

let sock = null;
let inicioConexao = 0;
let tentativas = 0;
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
    if (r?.key?.id) {
      enviadosPeloBot.add(r.key.id);
      if (enviadosPeloBot.size > 5000) enviadosPeloBot.delete(enviadosPeloBot.values().next().value);
    }
    if (conteudo.text && jid !== DONO_JID) db.addHistorico(jid, "bot", conteudo.text);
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
  if (!C.dono || C.dono.includes("X")) return;
  await enviar(DONO_JID, { text: texto }, { digitar: false });
}

// Envia depoimentos REAIS guardados com .addprova
async function enviarProvas(jid, quantas) {
  const lista = db.provas();
  if (!lista.length) {
    if (quantas >= 3) {
      await enviarVarias(jid, [
        [
          `💛 Estamos a reunir os depoimentos das mamãs que já estão a seguir o plano — em breve partilho aqui.`,
          ``,
          `Entretanto, a mamã está protegida: tem *${C.produto.garantiaDias} dias de garantia*. Se seguir o plano e achar que não ajudou, devolvemos o seu dinheiro. 🛡️`,
          ``,
          `Quer começar hoje? Responda *QUERO* 🌙`,
        ].join("\n"),
      ]);
    }
    return;
  }
  const escolhidas = [...lista].sort(() => Math.random() - 0.5).slice(0, quantas);
  if (quantas >= 3) await enviar(jid, { text: `📲 Veja o que dizem algumas mamãs que já seguem o plano: 👇` });
  for (const p of escolhidas) {
    const f = path.join(db.DIR, "provas", p.ficheiro || "");
    if (p.ficheiro && fs.existsSync(f)) {
      const buf = fs.readFileSync(f);
      if (p.tipo === "imagem") await enviar(jid, { image: buf, caption: p.legenda || "" });
      else if (p.tipo === "video") await enviar(jid, { video: buf, caption: p.legenda || "" });
      else if (p.tipo === "audio") await enviar(jid, { audio: buf, mimetype: "audio/ogg; codecs=opus", ptt: true });
    } else if (p.texto) {
      await enviar(jid, { text: `💬 “${p.texto}”` });
    }
    await esperar(aleatorio(600, 1400));
  }
  if (quantas >= 3) await enviarVarias(jid, [`A próxima pode ser a mamã. 💛 Responda *QUERO* para começar hoje à noite. 🌙`]);
}

// ---------------------------------------------------------------- entrega
async function entregar(jidCliente) {
  const c = db.cliente(jidCliente);
  const ficheiro = path.resolve(__dirname, C.produto.ficheiroEbook);
  if (!fs.existsSync(ficheiro)) {
    return `❌ Não encontrei o ebook em ${C.produto.ficheiroEbook}. Coloca o PDF nessa pasta (ou muda o caminho no config.js).`;
  }
  await enviar(jidCliente, {
    text: [
      `🎉 *Pagamento confirmado!* Obrigada, mamã 💛`,
      ``,
      `Aqui está o seu guia *${C.produto.nome}* 👇`,
      ``,
      `📌 *Como começar:*`,
      `1️⃣ Leia primeiro "Porque é que o bebé acorda" e "A tabela do sono"`,
      `2️⃣ Hoje à noite comece o *Dia 1* — só observar e anotar no Diário do Sono`,
      `3️⃣ Siga um dia de cada vez. Se um dia correr mal, repita-o 🙏`,
    ].join("\n"),
  });
  await enviar(jidCliente, { document: fs.readFileSync(ficheiro), mimetype: "application/pdf", fileName: path.basename(ficheiro) }, { digitar: false });
  await enviar(jidCliente, { text: `Qualquer dúvida durante os 7 dias, escreva-me aqui. Estou consigo! 🌙😴` });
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

const AJUDA = () =>
  [
    `🤖 *MENU DO DONO — Bot Noites Tranquilas*`,
    ``,
    `🧠 *ENSINAR*`,
    `▸ ${C.prefixo}ensinar pergunta | resposta`,
    `   ex.: ${C.prefixo}ensinar serve para gémeos? | Sim! O plano serve para gémeos 💛…`,
    `▸ ${C.prefixo}ensinados — lista o que já ensinaste`,
    `▸ ${C.prefixo}esquecer 3 — apaga a resposta nº 3`,
    `▸ ${C.prefixo}testar texto — vê o que o bot responderia`,
    ``,
    `📲 *DEPOIMENTOS (só reais, com autorização)*`,
    `▸ Responde a uma foto/vídeo/áudio com ${C.prefixo}addprova legenda`,
    `▸ ${C.prefixo}addprova texto do depoimento — guarda só texto`,
    `▸ ${C.prefixo}provas — lista · ${C.prefixo}delprova 2 — apaga`,
    ``,
    `💰 *VENDAS*`,
    `▸ ${C.prefixo}entregar 25884xxxxxxx — confirma pagamento e envia o ebook`,
    `   (dentro da conversa da cliente basta ${C.prefixo}entregar)`,
    `▸ ${C.prefixo}clientes — resumo de quem está em cada fase`,
    ``,
    `⏸️ *CONTROLO*`,
    `▸ ${C.prefixo}pausar 25884xxxxxxx 120 — bot cala-se com essa cliente (min)`,
    `▸ ${C.prefixo}retomar 25884xxxxxxx`,
    `▸ ${C.prefixo}bot on | off — liga/desliga as respostas`,
    `▸ ${C.prefixo}seguimento on | off — mensagens de seguimento`,
    ``,
    `💡 Se escreveres tu mesmo numa conversa, o bot pausa-a ${C.pausaQuandoDonoFalaMin} min sozinho.`,
  ].join("\n");

async function comandoDono(m, texto, jidConversa) {
  const [cmdBruto, ...resto] = texto.slice(C.prefixo.length).trim().split(/\s+/);
  const cmd = (cmdBruto || "").toLowerCase();
  const arg = resto.join(" ").trim();
  const meu = (sock.user?.id || "").split(":")[0].split("@")[0];
  const meuLid = (sock.user?.lid || "").split(":")[0].split("@")[0];
  const base = jidConversa.split("@")[0];
  const naConversaDeCliente = jidConversa !== DONO_JID && base !== meu && base !== meuLid && numeroDe(m.key) !== C.dono;
  // nunca responder ao comando dentro da conversa da cliente: a resposta vai para o dono
  const donoOk = C.dono && !C.dono.includes("X");
  const responderA = naConversaDeCliente ? (donoOk ? DONO_JID : `${meu}@s.whatsapp.net`) : jidConversa;
  const r = (t) => enviar(responderA, { text: t }, { digitar: false });

  switch (cmd) {
    case "menu":
    case "ajuda":
    case "comandos":
      return r(AJUDA());

    case "ensinar": {
      const [p, ...rs] = arg.split("|");
      const resp = rs.join("|").trim();
      if (!p?.trim() || !resp) return r(`❌ Usa assim:\n${C.prefixo}ensinar pergunta | resposta`);
      const total = db.ensinar(p.trim(), resp);
      return r(`✅ Aprendido! Quando perguntarem *"${p.trim()}"* vou responder:\n\n${resp}\n\n🧠 Respostas ensinadas: ${total}`);
    }
    case "ensinados": {
      const l = db.ensinados();
      if (!l.length) return r(`📭 Ainda não me ensinaste nada.\nUsa: ${C.prefixo}ensinar pergunta | resposta`);
      return r(`🧠 *RESPOSTAS ENSINADAS*\n\n` + l.map((e, i) => `*${i + 1}.* ${e.pergunta}\n   ↳ ${e.resposta.slice(0, 80)}${e.resposta.length > 80 ? "…" : ""}`).join("\n\n"));
    }
    case "esquecer": {
      const x = db.esquecer(parseInt(arg, 10));
      return r(x ? `🗑️ Esqueci: "${x.pergunta}"` : `❌ Número inválido. Vê a lista com ${C.prefixo}ensinados`);
    }
    case "testar": {
      if (!arg) return r(`Usa: ${C.prefixo}testar quanto custa?`);
      const res = await cerebro.responder("teste@s.whatsapp.net", arg);
      return r(`🧪 *Origem:* ${res.origem}\n\n` + res.msgs.join("\n\n— — —\n\n"));
    }

    case "addprova": {
      const ctx = m.message?.extendedTextMessage?.contextInfo;
      const citada = ctx?.quotedMessage;
      if (citada) {
        const tipo = citada.imageMessage ? "imagem" : citada.videoMessage ? "video" : citada.audioMessage ? "audio" : null;
        if (!tipo) return r(`❌ Responde a uma *foto, vídeo ou áudio* com ${C.prefixo}addprova`);
        const buf = await downloadMediaMessage({ key: { remoteJid: jidConversa, id: ctx.stanzaId, participant: ctx.participant }, message: citada }, "buffer", {}, { logger, reuploadRequest: sock.updateMediaMessage });
        const ext = { imagem: "jpg", video: "mp4", audio: "ogg" }[tipo];
        const ficheiro = `prova-${Date.now()}.${ext}`;
        fs.writeFileSync(path.join(db.DIR, "provas", ficheiro), buf);
        db.addProva({ tipo, ficheiro, legenda: arg });
        return r(`✅ Depoimento (${tipo}) guardado! Total: ${db.provas().length}`);
      }
      if (!arg) return r(`❌ Responde a uma foto/vídeo/áudio com ${C.prefixo}addprova, ou escreve ${C.prefixo}addprova texto do depoimento — Nome, Cidade`);
      db.addProva({ tipo: "texto", texto: arg });
      return r(`✅ Depoimento de texto guardado! Total: ${db.provas().length}`);
    }
    case "provas": {
      const l = db.provas();
      if (!l.length) return r(`📭 Sem depoimentos. Adiciona só depoimentos *reais* com ${C.prefixo}addprova`);
      return r(`📲 *DEPOIMENTOS*\n\n` + l.map((p, i) => `*${i + 1}.* [${p.tipo}] ${(p.legenda || p.texto || "").slice(0, 60)}`).join("\n"));
    }
    case "delprova": {
      const x = db.removerProva(parseInt(arg, 10));
      return r(x ? `🗑️ Depoimento apagado.` : `❌ Número inválido. Vê ${C.prefixo}provas`);
    }

    case "entregar":
    case "confirmar": {
      const alvo = arg ? acharCliente(arg) : naConversaDeCliente ? jidConversa : null;
      if (!alvo) return r(`❌ Usa: ${C.prefixo}entregar 25884xxxxxxx (ou escreve ${C.prefixo}entregar dentro da conversa da cliente)`);
      return r(await entregar(alvo));
    }
    case "clientes": {
      const l = db.todosClientes().filter((c) => !c.jid.startsWith("teste"));
      const por = (e) => l.filter((c) => c.estado === e);
      const lin = (arr) => arr.slice(-8).map((c) => `   • ${c.numero || c.jid.split("@")[0]}`).join("\n");
      return r(
        [
          `📊 *CLIENTES* (${l.length})`,
          ``,
          `🆕 Novos: ${por("novo").length}`,
          `👀 Interessados: ${por("interessado").length}`,
          `💳 A aguardar pagamento: ${por("aguardando_pagamento").length}`,
          lin(por("aguardando_pagamento")),
          `🧾 Comprovativo enviado (falta entregar): ${por("comprovativo").length}`,
          lin(por("comprovativo")),
          `✅ Clientes: ${por("cliente").length}`,
          `🚫 Pediram para parar: ${por("parou").length}`,
        ].filter(Boolean).join("\n")
      );
    }

    case "pausar": {
      const [numOuMin, min2] = arg.split(/\s+/);
      let alvo, min;
      if (naConversaDeCliente && (!numOuMin || numOuMin.length < 6)) { alvo = jidConversa; min = parseInt(numOuMin, 10) || 120; }
      else { alvo = acharCliente(numOuMin); min = parseInt(min2, 10) || 120; }
      if (!alvo) return r(`❌ Usa: ${C.prefixo}pausar 25884xxxxxxx 120`);
      db.atualizarCliente(alvo, { pausaAte: Date.now() + min * 60000 });
      return r(`⏸️ Bot pausado com ${alvo.split("@")[0]} durante ${min} min.`);
    }
    case "retomar": {
      const alvo = arg ? acharCliente(arg) : naConversaDeCliente ? jidConversa : null;
      if (!alvo) return r(`❌ Usa: ${C.prefixo}retomar 25884xxxxxxx`);
      db.atualizarCliente(alvo, { pausaAte: 0 });
      return r(`▶️ Bot voltou a responder a ${alvo.split("@")[0]}.`);
    }
    case "bot": {
      const on = /on|ligar|ativar|1/i.test(arg);
      db.mudarAjuste("botLigado", on);
      return r(on ? `✅ Bot LIGADO — a responder às clientes.` : `⛔ Bot DESLIGADO — não responde a ninguém até ${C.prefixo}bot on`);
    }
    case "seguimento": {
      const on = /on|ligar|ativar|1/i.test(arg);
      db.mudarAjuste("seguimentoLigado", on);
      return r(on ? `✅ Mensagens de seguimento LIGADAS.` : `⛔ Mensagens de seguimento DESLIGADAS.`);
    }
    default:
      return r(`❓ Comando desconhecido. Escreve ${C.prefixo}menu`);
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
  }, 2500);
  buffers.set(jid, b);
}

async function atenderTexto(jid, texto) {
  const c = db.cliente(jid);
  const res = await cerebro.responder(jid, texto);

  // Cliente que já comprou: não voltar a vender
  if (c.estado === "cliente" && ["preco", "comprar", "caro", "saudacao"].includes(res.origem)) {
    await enviarVarias(jid, [`Olá de novo, mamã! 💛 Como está a correr o plano? Conte-me como foram as últimas noites 🌙 — se tiver alguma dúvida, estou aqui.`]);
    return;
  }

  await enviarVarias(jid, res.msgs);
  if (res.enviarProvas) await enviarProvas(jid, res.enviarProvas);

  const novo = {};
  if (res.estado && !(c.estado === "cliente" || (c.estado === "comprovativo" && res.estado === "interessado") || (c.estado === "aguardando_pagamento" && res.estado === "interessado"))) {
    novo.estado = res.estado;
  }
  if (res.estado === "parou") novo.estado = "parou";
  db.atualizarCliente(jid, novo);

  if (res.avisarDono) {
    await avisarDono(
      res.origem === "humano"
        ? `🙋‍♀️ *Cliente quer falar com uma pessoa*\n📱 wa.me/${c.numero}\n💬 "${texto.slice(0, 200)}"\n\nO bot vai pausar-se quando lhe responderes.`
        : `🧾 *Cliente diz que pagou*\n📱 wa.me/${c.numero}\n💬 "${texto.slice(0, 200)}"\n\nConfirma no M-Pesa/e-Mola e responde:\n${C.prefixo}entregar ${c.numero}`
    );
  }
}

async function atenderMidia(m, jid, tipo) {
  const c = db.cliente(jid);
  if (tipo === "imagem" || tipo === "documento") {
    // muito provavelmente um comprovativo
    db.atualizarCliente(jid, { estado: c.estado === "cliente" ? "cliente" : "comprovativo" });
    if (c.estado === "cliente") return enviarVarias(jid, [`Recebido, mamã! 💛 Se tiver alguma dúvida sobre o plano, escreva-me aqui.`]);
    await enviarVarias(jid, [
      [
        `📸 *Comprovativo recebido!* Obrigada, mamã 🙏💛`,
        ``,
        `⏳ Estamos a confirmar o pagamento — é rapidinho.`,
        `📩 O seu guia chega *aqui mesmo* logo a seguir.`,
        ``,
        `Enquanto espera: hoje à noite já pode começar o *Dia 1* 🌙`,
      ].join("\n"),
    ]);
    if (C.dono && !C.dono.includes("X")) {
      await sock.sendMessage(DONO_JID, { forward: m }).catch(() => {});
      await avisarDono(`🧾 *NOVO COMPROVATIVO*\n📱 wa.me/${c.numero}\n\nConfirma no M-Pesa/e-Mola e responde:\n${C.prefixo}entregar ${c.numero}`);
    }
    return;
  }
  if (tipo === "audio") {
    return enviarVarias(jid, [`🎧 Mamã, por aqui ainda não consigo ouvir áudios. 🙏 Pode escrever a sua dúvida? Ou escolha uma opção:`, menuCliente()]);
  }
  if (tipo === "video") {
    return enviarVarias(jid, [`Recebido! 💛 Se tiver alguma dúvida, escreva-me aqui.`]);
  }
}

async function processar(m) {
  const jid = m.key.remoteJid;
  if (!ePrivado(jid) || !m.message) return;
  if (m.message.protocolMessage || m.message.reactionMessage) return;

  // ignora mensagens antigas (de antes de ligar o bot)
  const ts = Number(m.messageTimestamp || 0) * 1000;
  if (ts && ts < inicioConexao - 5000) return;

  const texto = textoDe(m);
  const tipo = tipoDe(m);
  const numero = numeroDe(m.key);
  const eDono = !m.key.fromMe && numero === C.dono;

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
    return enviar(jid, { text: `👋 Olá, chefe! Escreve *${C.prefixo}menu* para veres os comandos.` }, { digitar: false });
  }

  // ------ cliente ------
  const c = db.cliente(jid);
  db.atualizarCliente(jid, { numero, nome: m.pushName || c.nome, ultimaCliente: Date.now(), seguimentos: 0 });
  if (texto) db.addHistorico(jid, "cliente", texto);

  if (!db.ajustes().botLigado) return;
  if (c.pausaAte && Date.now() < c.pausaAte) return;
  if (c.estado === "parou" && !/^(ola|oi|bom dia|boa tarde|boa noite)/.test(cerebro.normalizar(texto))) return;
  if (c.estado === "parou") db.atualizarCliente(jid, { estado: "novo" });

  if (tipo !== "texto" && tipo !== "sticker") return naFila(jid, () => atenderMidia(m, jid, tipo));
  if (!texto) return;
  agendarResposta(jid, texto);
}

// ---------------------------------------------------------------- seguimento
function horaMaputo() {
  return Number(new Date().toLocaleString("en-GB", { timeZone: "Africa/Maputo", hour: "2-digit", hour12: false }));
}

async function cicloSeguimento() {
  if (!sock || !db.ajustes().seguimentoLigado || !db.ajustes().botLigado) return;
  const h = horaMaputo();
  if (h < 8 || h >= 21) return; // não incomodar à noite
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
    naFila(c.jid, async () => {
      await enviarVarias(c.jid, SEGUIMENTOS[i]());
      if (i === 1) await enviarProvas(c.jid, 1);
    });
    await esperar(aleatorio(3000, 8000)); // espaça os envios
  }
}
setInterval(() => cicloSeguimento().catch(() => {}), 60 * 1000);

// ---------------------------------------------------------------- ligação (igual ao BotCleiton)
async function pedirCodigo(s) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const numero = await new Promise((res) => {
    console.log("📱 Digite o número do WhatsApp do BOT com DDI (ex: 258841234567):");
    rl.question("", (a) => { rl.close(); res(a.trim().replace(/\D/g, "")); });
  });
  if (numero.length < 10) {
    console.log("❌ Número inválido.");
    process.exit(1);
  }
  await esperar(1500);
  const codigo = await s.requestPairingCode(numero);
  console.log(`\n✅ CÓDIGO DE PAREAMENTO: ${codigo}\n`);
  console.log("👉 No telemóvel: WhatsApp › Dispositivos ligados › Ligar dispositivo › Ligar com número de telefone › escreva o código.\n");
}

async function ligar() {
  const { state, saveCreds } = await useMultiFileAuthState(path.join(__dirname, "auth"));
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: undefined }));

  sock = makeWASocket({
    version,
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
    logger,
    printQRInTerminal: false,
    browser: Browsers.macOS("Chrome"),
    markOnlineOnConnect: false,
    syncFullHistory: false,
  });

  sock.ev.on("creds.update", saveCreds);
  if (!state.creds.registered) pedirCodigo(sock).catch((e) => console.log("❌ Erro no código:", e?.message || e));

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      tentativas = 0;
      inicioConexao = Date.now();
      console.log(`✅ Bot ligado como ${sock.user?.id?.split(":")[0]} — a atender no privado 🌙`);
      avisarDono(`🤖 Bot Noites Tranquilas ligado! Escreve *${C.prefixo}menu* para veres os comandos.`).catch(() => {});
    }
    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log("🚪 Sessão terminada no telemóvel. Apague a pasta auth/ e inicie de novo para gerar outro código.");
        return;
      }
      tentativas++;
      const espera = Math.min(30000, 3000 * tentativas);
      console.log(`🔌 Ligação caiu (${code || "?"}). A religar em ${espera / 1000}s…`);
      setTimeout(() => ligar().catch(console.error), espera);
    }
  });

  sock.ev.on("messages.upsert", ({ messages, type }) => {
    if (type !== "notify" && type !== "append") return;
    for (const m of messages) processar(m).catch((e) => console.log("⚠️", e?.message || e));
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

console.log("🌙 A iniciar o Bot Noites Tranquilas…");
if (!process.env.GROQ_API_KEY) console.log("ℹ️  Sem GROQ_API_KEY: o bot usa só as respostas prontas e as que lhe ensinares.");
ligar().catch((e) => console.log("💥", e?.message || e));
