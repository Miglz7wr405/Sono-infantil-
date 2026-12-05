module.exports = {
  comando: ["bot"],
  categoria: "⏸️ CONTROLO",
  uso: "bot on | off",
  descricao: "liga/desliga as respostas automáticas",
  run: async (sock, msg, args, ctx) => {
    const on = /on|ligar|ativar|1/i.test(ctx.arg);
    ctx.db.mudarAjuste("botLigado", on);
    return ctx.r(on ? `✅ Bot LIGADO — a responder às clientes.` : `⛔ Bot DESLIGADO — não responde a ninguém até ${ctx.C.prefixo}bot on`);
  },
};
