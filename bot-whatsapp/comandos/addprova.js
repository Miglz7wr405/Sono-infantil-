const fs = require("fs");
const path = require("path");
module.exports = {
  comando: ["addprova"],
  categoria: "📲 DEPOIMENTOS (só reais)",
  uso: "addprova legenda",
  descricao: "responde a uma foto/vídeo/áudio (ou escreve o texto do depoimento)",
  run: async (sock, msg, args, ctx) => {
    const { C, db, r, arg } = ctx;
    const info = msg.message?.extendedTextMessage?.contextInfo;
    const citada = info?.quotedMessage;
    if (citada) {
      const tipo = citada.imageMessage ? "imagem" : citada.videoMessage ? "video" : citada.audioMessage ? "audio" : null;
      if (!tipo) return r(`❌ Responde a uma *foto, vídeo ou áudio* com ${C.prefixo}addprova`);
      const buf = await ctx.downloadMediaMessage({ key: { remoteJid: ctx.jidConversa, id: info.stanzaId, participant: info.participant }, message: citada }, "buffer", {}, { logger: ctx.logger, reuploadRequest: sock.updateMediaMessage });
      const ext = { imagem: "jpg", video: "mp4", audio: "ogg" }[tipo];
      const ficheiro = `prova-${Date.now()}.${ext}`;
      fs.writeFileSync(path.join(db.DIR, "provas", ficheiro), buf);
      db.addProva({ tipo, ficheiro, legenda: arg });
      return r(`✅ Depoimento (${tipo}) guardado! Total: ${db.provas().length}`);
    }
    if (!arg) return r(`❌ Responde a uma foto/vídeo/áudio com ${C.prefixo}addprova, ou escreve ${C.prefixo}addprova texto do depoimento — Nome, Cidade`);
    db.addProva({ tipo: "texto", texto: arg });
    return r(`✅ Depoimento de texto guardado! Total: ${db.provas().length}`);
  },
};
