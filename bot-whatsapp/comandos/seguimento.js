module.exports = {
  comando: ["seguimento"],
  categoria: "⏸️ CONTROLO",
  uso: "seguimento on | off",
  descricao: "mensagens de recuperação para quem ficou calada",
  run: async (sock, msg, args, ctx) => {
    const on = /on|ligar|ativar|1/i.test(ctx.arg);
    ctx.db.mudarAjuste("seguimentoLigado", on);
    return ctx.r(on ? `✅ Mensagens de seguimento LIGADAS.` : `⛔ Mensagens de seguimento DESLIGADAS.`);
  },
};
