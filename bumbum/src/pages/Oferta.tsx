import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONFIG, avisoEtico } from "../config";
import { expirada, formatar, lerRespostas, precoAtual, restante } from "../lib/oferta";
import Urgencia from "../components/Urgencia";

function titulo(q1?: string) {
  switch (q1) {
    case "caido":    return "Bumbum caído? Em 21 dias fica empinado.";
    case "quadrado": return "Bumbum quadrado? Em 21 dias fica redondo.";
    case "flacido":  return "Bumbum flácido? Em 21 dias fica firme.";
    case "mais":     return "Já tens bumbum — em 21 dias fica maior.";
    default:         return "Bumbum empinado em 21 dias — em casa.";
  }
}

export default function Oferta() {
  const r = lerRespostas();
  const [preco, setPreco] = useState(precoAtual());
  const [t, setT] = useState(restante());

  useEffect(() => {
    const i = setInterval(() => { setT(restante()); setPreco(precoAtual()); }, 1000);
    return () => clearInterval(i);
  }, []);

  const exp = expirada();

  return (
    <>
      <Urgencia />
      <div className="wrap">

        {/* ============ HERO ============ */}
        <div className="hero">
          <div className="hero-kicker">🍑 BUMBUM EMPINADO · 21 DIAS</div>
          <h1 className="hero-h1">{titulo(r.q1)}</h1>
          <p className="hero-sub">
            O método em casa, <b>20 minutos por dia</b>. Sem agachamento pesado,
            sem academia, sem aparelhos.
          </p>

          {/* VSL slot — definir CONFIG.vslUrl para ativar */}
          {CONFIG.vslUrl ? (
            <div className="vsl">
              <video
                controls
                playsInline
                preload="metadata"
                src={CONFIG.vslUrl}
              />
              <div className="vsl-dica">▶️ Toque para ver o método em 2 minutos</div>
            </div>
          ) : (
            <div className="vsl placeholder">
              <div className="vsl-ply">▶</div>
              <div className="vsl-ttl">Vê o método em 2 minutos</div>
              <div className="vsl-sub">Toca em <b>QUERO O MEU BUMBUM EMPINADO</b> para começar</div>
            </div>
          )}

          <Link to="/pagamento" className="cta big">
            QUERO O MEU BUMBUM EMPINADO
          </Link>
          <p className="garant-mini">🔒 e-Mola / M-Pesa • Garantia de 7 dias • Entrega no WhatsApp</p>
        </div>

        {/* ============ DOR ============ */}
        <section className="bloco">
          <p className="hint">ISTO JÁ TE ACONTECEU?</p>
          <h2>Agachas há meses — e só a coxa cresce.</h2>
          <ul className="dor">
            <li><span>😩</span> Sentes vergonha de usar calça justa e vestido colado.</li>
            <li><span>😤</span> Cansaste-te de ver o bumbum das outras no Instagram.</li>
            <li><span>😢</span> A lombar dói antes do glúteo sentir qualquer coisa.</li>
            <li><span>💸</span> Não tens tempo nem dinheiro para academia e personal.</li>
          </ul>
        </section>

        {/* ============ PROMESSA / DESEJO ============ */}
        <section className="bloco promessa">
          <p className="hint">EM 21 DIAS</p>
          <h2>Vais vestir aquela calça — e <span className="d">sentir a diferença</span>.</h2>
          <ul className="desejo">
            <li>✓ O espelho mostra uma curva que não havia.</li>
            <li>✓ A roupa que estava guardada volta para o corpo.</li>
            <li>✓ Olhas para trás na foto e sorris.</li>
            <li>✓ O marido / namorado nota — <b>sem precisares dizer nada</b>.</li>
          </ul>
        </section>

        {/* ============ MÉTODO ============ */}
        <section className="bloco">
          <p className="hint">O MÉTODO</p>
          <h2>3 semanas. 1 plano simples.</h2>
          <div className="metodo">
            <div className="m"><b>1</b> <span>ATIVAR</span><p>Acordar o glúteo adormecido.</p></div>
            <div className="m"><b>2</b> <span>CONSTRUIR</span><p>Volume e firmeza.</p></div>
            <div className="m"><b>3</b> <span>ESCULPIR</span><p>Forma redonda e empinada.</p></div>
          </div>
        </section>

        {/* ============ CTA MEIO ============ */}
        <Link to="/pagamento" className="cta big">
          COMEÇAR AGORA — {preco} {CONFIG.moeda}
        </Link>

        {/* ============ O QUE RECEBE ============ */}
        <section className="bloco receber">
          <p className="hint">O QUE VAI RECEBER NO WHATSAPP</p>
          <h2>Tudo dentro do telemóvel.</h2>
          <ul className="itens-s">
            <li>✓ Guia de 21 dias passo a passo (PDF)</li>
            <li>✓ Vídeo curto de cada exercício</li>
            <li>✓ Versão casa + versão academia</li>
            <li>✓ Guia de alimentação moçambicana</li>
            <li>✓ <b>BÓNUS:</b> treino de 10 min para dias corridos</li>
            <li>✓ <b>BÓNUS:</b> checklist de postura (zero dor na lombar)</li>
          </ul>
        </section>

        {/* ============ PREÇO ============ */}
        <section className="precao">
          <div className="de">De <s>{CONFIG.precoAntigo} {CONFIG.moeda}</s> por apenas</div>
          <div className="val">{preco}<small>{CONFIG.moeda}</small></div>
          <div className="dia">Pagamento único · menos de 11 MT por dia</div>
          {!exp ? (
            <div className="cron">⏰ Oferta termina em <b>{formatar(t)}</b></div>
          ) : (
            <div className="cron off">Oferta terminada — preço normal</div>
          )}
          <Link to="/pagamento" className="cta big branco">
            QUERO AGORA — {preco} {CONFIG.moeda}
          </Link>
          <p className="min">🔒 e-Mola / M-Pesa · Entrega imediata no WhatsApp</p>
        </section>

        {/* ============ GARANTIA ============ */}
        <section className="garantia2">
          <div className="sel">7</div>
          <div>
            <b>Garantia de 7 dias.</b>
            <p>Se não gostar, manda uma mensagem no WhatsApp e devolvemos o dinheiro. Sem perguntas.</p>
          </div>
        </section>

        {/* ============ CTA FINAL ============ */}
        <Link to="/pagamento" className="cta big">
          SIM, QUERO O MEU PLANO ▸
        </Link>
        <p className="min centro">Entrega imediata · acesso para sempre</p>

        <p className="rodape">{avisoEtico}</p>
      </div>

      {/* Sticky CTA permanente no fundo */}
      <div className="stickyCta on">
        <div className="inner">
          <Link to="/pagamento" className="cta big">
            QUERO AGORA — {preco} {CONFIG.moeda} ▸
          </Link>
        </div>
      </div>
    </>
  );
}
