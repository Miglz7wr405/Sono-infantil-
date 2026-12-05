module.exports = {
  comando: ["clientes"],
  categoria: "💰 VENDAS",
  uso: "clientes",
  descricao: "resumo de quem está em cada fase",
  run: async (sock, msg, args, ctx) => {
    const l = ctx.db.todosClientes().filter((c) => !c.jid.startsWith("teste"));
    const por = (e) => l.filter((c) => c.estado === e);
    const lin = (arr) => arr.slice(-8).map((c) => `   • ${c.nome ? c.nome + " " : ""}${c.numero || c.jid.split("@")[0]}`).join("\n");
    return ctx.r([
      `📊 *CLIENTES* (${l.length})`, ``,
      `🆕 Novos: ${por("novo").length}`,
      `👀 Interessados: ${por("interessado").length}`,
      `💳 A aguardar pagamento: ${por("aguardando_pagamento").length}`, lin(por("aguardando_pagamento")),
      `🧾 Comprovativo enviado (falta .entregar): ${por("comprovativo").length}`, lin(por("comprovativo")),
      `✅ Clientes: ${por("cliente").length}`,
      `🚫 Pediram para parar: ${por("parou").length}`,
    ].filter(Boolean).join("\n"));
  },
};
