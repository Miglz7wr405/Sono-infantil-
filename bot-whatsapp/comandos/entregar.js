// .entregar — depois de verificares o pagamento: manda "está tudo ok" + o ebook
module.exports = {
  comando: ["entregar", "confirmar"],
  categoria: "💰 VENDAS",
  uso: "entregar 258841234567",
  descricao: "pagamento verificado → envia o ebook (na conversa da cliente basta .entregar)",
  run: async (sock, msg, args, ctx) => {
    const alvo = ctx.arg ? ctx.acharCliente(ctx.arg) : ctx.naConversaDeCliente ? ctx.jidConversa : null;
    if (!alvo) return ctx.r(`❌ Usa: ${ctx.C.prefixo}entregar 25884xxxxxxx (ou escreve ${ctx.C.prefixo}entregar dentro da conversa da cliente)`);
    return ctx.r(await ctx.entregar(alvo));
  },
};
