module.exports = {
  comando: ["testar"],
  categoria: "🧠 ENSINAR",
  uso: "testar quanto custa?",
  descricao: "vê o que o bot responderia a uma cliente",
  run: async (sock, msg, args, ctx) => {
    if (!ctx.arg) return ctx.r(`Usa: ${ctx.C.prefixo}testar quanto custa?`);
    const res = await ctx.cerebro.responder({ jid: "teste", estado: "novo", historico: [] }, ctx.arg);
    const extra = [res.video && "🎬 + vídeo", res.depoimentos && `📲 + ${res.depoimentos} depoimento(s)`].filter(Boolean).join("  ");
    return ctx.r(`🧪 *Origem:* ${res.origem} ${extra}\n\n` + [...res.msgs, ...(res.depois || [])].join("\n\n— — —\n\n"));
  },
};
