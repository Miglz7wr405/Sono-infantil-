module.exports = {
  comando: ["ensinar"],
  categoria: "🧠 ENSINAR",
  uso: "ensinar pergunta | resposta",
  descricao: "ex.: .ensinar serve para gémeos? | Sim! 💛",
  run: async (sock, msg, args, ctx) => {
    const [p, ...rs] = ctx.arg.split("|");
    const resp = rs.join("|").trim();
    if (!p?.trim() || !resp) return ctx.r(`❌ Usa assim:\n${ctx.C.prefixo}ensinar pergunta | resposta`);
    const total = ctx.db.ensinar(p.trim(), resp);
    return ctx.r(`✅ Aprendido! Quando perguntarem *"${p.trim()}"* vou responder:\n\n${resp}\n\n🧠 Respostas ensinadas: ${total}`);
  },
};
