// .mpesa / .emola — os teus números de pagamento com o nome do titular
module.exports = {
  comando: ["mpesa", "emola"],
  categoria: "💳 PAGAMENTO",
  uso: "mpesa 841234567 Nome do Titular",
  descricao: "igual para .emola 861234567 Nome · .mpesa off esconde",
  run: async (sock, msg, args, ctx) => {
    const { cmd, arg, db, r, C } = ctx;
    const rotulo = cmd === "mpesa" ? "M-Pesa" : "e-Mola";
    if (/^(off|desligar|remover|apagar)$/i.test(arg)) {
      const atual = db.contasPagamento()[cmd];
      db.mudarConta(cmd, { ...atual, ativo: false });
      return r(`⛔ ${rotulo} escondido. As clientes só veem a outra conta.\nPara voltar: ${C.prefixo}${cmd} número Nome`);
    }
    const mm = arg.match(/^\+?([\d\s]{9,15})\s+(.{2,60})$/);
    if (!mm) return r(`❌ Usa assim:\n${C.prefixo}${cmd} ${cmd === "mpesa" ? "84" : "86"}1234567 Nome do Titular`);
    const numero = mm[1].replace(/\s/g, "").replace(/^258/, "");
    db.mudarConta(cmd, { numero, nome: mm[2].trim(), ativo: true });
    return r(`✅ *${rotulo}* guardado!\n📲 ${numero}\n👤 ${mm[2].trim()}\n\nVê como fica: ${C.prefixo}pagamento`);
  },
};
