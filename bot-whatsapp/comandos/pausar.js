module.exports = {
  comando: ["pausar"],
  categoria: "⏸️ CONTROLO",
  uso: "pausar 258841234567 120",
  descricao: "bot cala-se com essa cliente (minutos)",
  run: async (sock, msg, args, ctx) => {
    const [numOuMin, min2] = ctx.arg.split(/\s+/);
    let alvo, min;
    if (ctx.naConversaDeCliente && (!numOuMin || numOuMin.length < 6)) { alvo = ctx.jidConversa; min = parseInt(numOuMin, 10) || 120; }
    else { alvo = ctx.acharCliente(numOuMin); min = parseInt(min2, 10) || 120; }
    if (!alvo) return ctx.r(`❌ Usa: ${ctx.C.prefixo}pausar 25884xxxxxxx 120`);
    ctx.db.atualizarCliente(alvo, { pausaAte: Date.now() + min * 60000 });
    return ctx.r(`⏸️ Bot pausado com ${alvo.split("@")[0]} durante ${min} min.`);
  },
};
