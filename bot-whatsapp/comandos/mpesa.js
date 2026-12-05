// .mpesa / .emola — os teus números de pagamento com o nome do titular
module.exports = {
  comando: ["mpesa"],
  categoria: "💳 PAGAMENTO",
  uso: "mpesa 841234567 Nome do Titular",
  descricao: "o teu M-Pesa + nome do titular · .mpesa off esconde",
  run: async (sock, msg, args, ctx) => {
    const { cmd, arg, db, r, C } = ctx;
    const rotulo = cmd === "mpesa" ? "M-Pesa" : "e-Mola";
    if (/^(off|desligar|remover|apagar)$/i.test(arg)) {
      const atual = db.contasPagamento()[cmd];
      db.mudarConta(cmd, { ...atual, ativo: false });
      return r(`⛔ ${rotulo} escondido. As clientes só veem a outra conta.\nPara voltar: ${C.prefixo}${cmd} número Nome`);
    }
    if (!arg) {
      const a = db.contasPagamento()[cmd] || {};
      return r(`💳 *${rotulo} atual*\n📲 ${a.numero || "-"}\n👤 ${a.nome || "-"}${a.ativo === false ? "\n⛔ (escondido)" : ""}\n\nPara mudar: ${C.prefixo}${cmd} número Nome`);
    }
    const mm = arg.match(/^\+?([\d\s]{9,15})\s+(.{2,60})$/);
    if (!mm) return r(`❌ Usa assim:\n${C.prefixo}${cmd} ${cmd === "mpesa" ? "841234567 Nome do Titular" : "867272348 Maria"}`);
    const numero = mm[1].replace(/\s/g, "").replace(/^258/, "");
    db.mudarConta(cmd, { numero, nome: mm[2].trim(), ativo: true });
    return r(`✅ *${rotulo}* guardado!\n📲 ${numero}\n👤 ${mm[2].trim()}\n\nVê como fica: ${C.prefixo}pagamento`);
  },
};
