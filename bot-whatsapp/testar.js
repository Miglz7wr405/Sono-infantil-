// Testa as respostas do bot sem ligar ao WhatsApp:  npm run testar
// ou:  node testar.js "quanto custa?"
const cerebro = require("./lib/cerebro");

const perguntas = process.argv.slice(2).length
  ? [process.argv.slice(2).join(" ")]
  : [
      "Olá", "boa noite", "Quanto custa?", "qual é o preço", "Quero comprar", "sim", "como pago",
      "Já paguei", "o que vem no ebook?", "como recebo?", "preciso imprimir?", "serve para bebé de 8 meses?",
      "vou ter de deixar chorar?", "isso funciona mesmo?", "tem depoimentos?", "tem garantia?",
      "isso é golpe?", "está caro, faz por 200", "o meu bebé está com febre", "quero falar com uma pessoa",
      "obrigada", "não quero mais", "3", "olá, queria saber quanto custa o plano para o meu bebé de 1 ano",
      "a minha sogra diz que é normal",
    ];

(async () => {
  for (const p of perguntas) {
    const r = await cerebro.responder("teste@s.whatsapp.net", p);
    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n👩 ${p}\n🤖 [${r.origem}${r.estado ? " → " + r.estado : ""}${r.enviarProvas ? " +provas" : ""}${r.avisarDono ? " +avisa dono" : ""}]`);
    if (process.argv.slice(2).length || process.env.COMPLETO) console.log(r.msgs.join("\n\n— — —\n\n"));
  }
  process.exit(0);
})();
