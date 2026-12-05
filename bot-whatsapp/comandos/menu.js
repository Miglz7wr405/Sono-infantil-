// .menu — lista automática de todos os comandos da pasta comandos/
module.exports = {
  comando: ["menu", "ajuda", "comandos"],
  categoria: "📋 GERAL",
  uso: "menu",
  descricao: "mostra este menu",
  run: async (sock, msg, args, ctx) => {
    const { C, todosComandos } = ctx;
    const grupos = {};
    for (const c of todosComandos()) (grupos[c.categoria || "📋 GERAL"] ||= []).push(c);
    const linhas = [`╔══════════════════╗`, `   🌙 *NOITES TRANQUILAS*`, `   👑 MENU DO DONO`, `╚══════════════════╝`];
    for (const [cat, lista] of Object.entries(grupos)) {
      linhas.push(``, `*${cat}*`);
      for (const c of lista) linhas.push(`➤ ${C.prefixo}${c.uso || c.comando[0]}${c.descricao ? `\n   ↳ ${c.descricao}` : ""}`);
    }
    linhas.push(``, `━━━━━━━━━━━━━━━`, `⚡ Total: ${todosComandos().length} comandos`, `💡 Se escreveres tu numa conversa, o bot pausa-a ${C.pausaQuandoDonoFalaMin} min.`);
    return ctx.r(linhas.join("\n"));
  },
};
