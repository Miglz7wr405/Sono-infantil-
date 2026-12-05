// Testa o bot SEM WhatsApp.
//   npm run testar                  → simula conversas típicas, com as respostas completas
//   node testar.js "quanto custa?"  → mostra a resposta a uma pergunta
const cerebro = require("./lib/cerebro");

const conversas = {
  "Mamã que segue o funil": ["Olá", "3", "sim", "quero", "já paguei"],
  "Mamã desconfiada": ["boa noite, isso é golpe?", "tem depoimentos?", "vou pensar"],
  "Mamã que acha caro": ["quanto custa?", "está caro, faz por 200", "não tenho dinheiro agora"],
  "Perguntas soltas": ["o meu bebé tem 8 meses, serve?", "vou ter de o deixar chorar?", "como recebo?", "preciso imprimir?", "tem garantia?", "isso funciona mesmo?", "vou falar com o meu marido", "o bebé está com febre", "quero falar com uma pessoa", "6", "obrigada", "não quero, obrigada"],
};

async function simular(nome, msgs) {
  const c = { jid: "teste", nome: "Ana", estado: "novo", historico: [], aguarda: null };
  console.log(`\n\n████████ ${nome} ████████`);
  for (const t of msgs) {
    const r = await cerebro.responder(c, t);
    c.aguarda = r.aguarda || null;
    if (r.estado) c.estado = r.estado;
    console.log(`\n👩 ${t}`);
    console.log(`   ⤷ [${r.origem}${r.video ? " +🎬vídeo" : ""}${r.depoimentos ? " +📲depoimentos" : ""}${r.avisarDono ? " +🔔dono" : ""}]`);
    for (const m of [...r.msgs, ...(r.depois || [])]) console.log("🤖 " + m.replace(/\n/g, "\n   ") + "\n");
  }
}

(async () => {
  const arg = process.argv.slice(2).join(" ");
  if (arg) await simular("Pergunta", [arg]);
  else for (const [n, m] of Object.entries(conversas)) await simular(n, m);
  process.exit(0);
})();
