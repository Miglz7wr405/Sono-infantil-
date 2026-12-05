module.exports = {
  comando: ["pagamento"],
  categoria: "💳 PAGAMENTO",
  uso: "pagamento",
  descricao: "vê como a cliente recebe os dados",
  run: async (sock, msg, args, ctx) => ctx.r(`👀 *Assim a cliente recebe:*\n\n` + require("../lib/respostas").blocoPagamento()),
};
