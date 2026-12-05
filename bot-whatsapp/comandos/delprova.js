module.exports = {
  comando: ["delprova"],
  categoria: "📲 DEPOIMENTOS (só reais)",
  uso: "delprova 2",
  descricao: "apaga o depoimento nº 2",
  run: async (sock, msg, args, ctx) => {
    const x = ctx.db.removerProva(parseInt(ctx.arg, 10));
    return ctx.r(x ? `🗑️ Depoimento apagado.` : `❌ Número inválido. Vê ${ctx.C.prefixo}provas`);
  },
};
