// .dono — mostra ou muda o número do dono (quem manda nos comandos e recebe os comprovativos)
module.exports = {
  comando: ["dono"],
  categoria: "📋 GERAL",
  uso: "dono 258841234567",
  descricao: "muda o número do dono (sem número: mostra o atual)",
  run: async (sock, msg, args, ctx) => {
    const n = ctx.arg.replace(/\D/g, "");
    if (!n) return ctx.r(`👑 Dono atual: ${ctx.donoNumero() ? "+" + ctx.donoNumero() : "não definido"}`);
    if (n.length < 11) return ctx.r(`❌ Usa com 258 à frente: ${ctx.C.prefixo}dono 258841234567`);
    ctx.db.mudarAjuste("dono", n);
    ctx.db.mudarAjuste("donoLid", "");
    return ctx.r(`✅ Novo dono: +${n}\nOs comprovativos e avisos vão para esse número.`);
  },
};
