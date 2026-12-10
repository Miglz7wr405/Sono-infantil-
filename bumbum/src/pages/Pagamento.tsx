import { Link } from "react-router-dom";
import { CONFIG } from "../config";
import { precoAtual } from "../lib/oferta";

function abrir(metodo: "emola" | "mpesa") {
  const link = CONFIG.linksPagamento[metodo];
  if (link) {
    window.location.href = link;
    return;
  }
  const nome = metodo === "emola" ? "e-Mola" : "M-Pesa";
  const preco = precoAtual();
  const msg = encodeURIComponent(`Olá! Quero o ${CONFIG.nomeProduto} por ${preco} ${CONFIG.moeda}. Vou pagar com ${nome}.`);
  window.location.href = `https://wa.me/${CONFIG.whatsapp}?text=${msg}`;
}

export default function Pagamento() {
  const preco = precoAtual();
  return (
    <div className="wrap">
      <Link to="/oferta" className="topo-logo" style={{ color: "#fff" }}>
        <span className="pt">←</span> voltar
      </Link>

      <div className="mockup-pag">
        <img src="/img/mockup-produto.webp" alt="Mockup do produto" />
      </div>

      <h1 className="pag-titulo">Está quase! 🎉</h1>
      <p className="pag-sub">Escolha como quer pagar o seu plano</p>

      <div className="pag-preco">
        <span className="de">{CONFIG.precoAntigo} {CONFIG.moeda}</span>
        <div className="v">{preco}<small>{CONFIG.moeda}</small></div>
      </div>

      <button className="btn-pag emola" onClick={() => abrir("emola")}>
        <span className="logo">e-Mola</span>
        <span>Pagar com e-Mola</span>
        <span className="seta">›</span>
      </button>
      <button className="btn-pag mpesa" onClick={() => abrir("mpesa")}>
        <span className="logo">M-Pesa</span>
        <span>Pagar com M-Pesa</span>
        <span className="seta">›</span>
      </button>

      <div className="pag-instr">
        ✓ Pagamento único • acesso para sempre<br />
        📲 Depois de pagar, envie o comprovativo no WhatsApp.<br />
        Entrega do plano em alguns minutos.
      </div>

      <div className="garantia" style={{ marginTop: 18 }}>
        <div className="sel">✓</div>
        <div>
          <b>Garantia de 7 dias.</b>
          <p style={{ marginTop: 6, fontSize: 13.5, color: "#f1e1ea" }}>Se não gostar, devolvemos o seu dinheiro. Sem perguntas.</p>
        </div>
      </div>

      <Link to="/oferta" className="voltar">← voltar à página</Link>
    </div>
  );
}
