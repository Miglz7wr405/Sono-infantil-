module.exports = {
  comando: ["ensinados"],
  categoria: "🧠 ENSINAR",
  uso: "ensinados",
  descricao: "lista o que já ensinaste",
  run: async (sock, msg, args, ctx) => {
    const l = ctx.db.ensinados();
    if (!l.length) return ctx.r(`📭 Ainda não me ensinaste nada.\nUsa: ${ctx.C.prefixo}ensinar pergunta | resposta`);
    return ctx.r(`🧠 *RESPOSTAS ENSINADAS*\n\n` + l.map((e, i) => `*${i + 1}.* ${e.pergunta}\n   ↳ ${e.resposta.slice(0, 80)}${e.resposta.length > 80 ? "…" : ""}`).join("\n\n"));
  },
};
