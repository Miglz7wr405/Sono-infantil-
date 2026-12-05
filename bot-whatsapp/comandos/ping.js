module.exports = {
  comando: ["ping", "status"],
  categoria: "📋 GERAL",
  uso: "ping",
  descricao: "vê se o bot está ligado",
  run: async (sock, msg, args, ctx) => {
    const a = ctx.db.ajustes();
    const ia = require("../lib/ia");
    return ctx.r([
      `🏓 *Pong!* Bot ligado ✅`,
      `🤖 Respostas: ${a.botLigado === false ? "⛔ desligadas" : "✅ ligadas"}`,
      `🔁 Seguimento: ${a.seguimentoLigado === false ? "⛔ desligado" : "✅ ligado"}`,
      `🧠 IA: ${ia.configurada() ? `${ctx.C.ia.provedor} ✅` : "⛔ sem chave"}`,
      `👑 Dono: +${ctx.donoNumero() || "?"}`,
    ].join("\n"));
  },
};
