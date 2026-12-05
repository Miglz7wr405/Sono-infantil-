module.exports = {
  comando: ["provas", "depoimentos"],
  categoria: "📲 DEPOIMENTOS (só reais)",
  uso: "provas",
  descricao: "lista os depoimentos guardados",
  run: async (sock, msg, args, ctx) => {
    const l = ctx.db.provas();
    if (!l.length) return ctx.r(`📭 Sem depoimentos. Adiciona só depoimentos *reais* com ${ctx.C.prefixo}addprova (ou copia para midia/depoimentos)`);
    return ctx.r(`📲 *DEPOIMENTOS*\n\n` + l.map((p, i) => `*${i + 1}.* [${p.tipo}] ${(p.legenda || p.texto || "").slice(0, 60)}`).join("\n"));
  },
};
