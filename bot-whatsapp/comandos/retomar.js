module.exports = {
  comando: ["retomar"],
  categoria: "⏸️ CONTROLO",
  uso: "retomar 258841234567",
  descricao: "bot volta a responder a essa cliente",
  run: async (sock, msg, args, ctx) => {
    const alvo = ctx.arg ? ctx.acharCliente(ctx.arg) : ctx.naConversaDeCliente ? ctx.jidConversa : null;
    if (!alvo) return ctx.r(`❌ Usa: ${ctx.C.prefixo}retomar 25884xxxxxxx`);
    ctx.db.atualizarCliente(alvo, { pausaAte: 0 });
    return ctx.r(`▶️ Bot voltou a responder a ${alvo.split("@")[0]}.`);
  },
};
