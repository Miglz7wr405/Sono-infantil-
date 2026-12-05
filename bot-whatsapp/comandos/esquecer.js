module.exports = {
  comando: ["esquecer"],
  categoria: "🧠 ENSINAR",
  uso: "esquecer 3",
  descricao: "apaga a resposta ensinada nº 3",
  run: async (sock, msg, args, ctx) => {
    const x = ctx.db.esquecer(parseInt(ctx.arg, 10));
    return ctx.r(x ? `🗑️ Esqueci: "${x.pergunta}"` : `❌ Número inválido. Vê a lista com ${ctx.C.prefixo}ensinados`);
  },
};
