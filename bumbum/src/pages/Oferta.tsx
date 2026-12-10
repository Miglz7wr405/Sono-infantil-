import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONFIG, avisoEtico } from "../config";
import { expirada, formatar, lerRespostas, precoAtual, restante } from "../lib/oferta";
import Urgencia from "../components/Urgencia";
import Reveal from "../components/Reveal";

function tituloGluteo(q1?: string) {
  switch (q1) {
    case "caido":     return "Glúteo caído — tem solução 💪";
    case "quadrado":  return "Glúteo quadrado — precisa de redondeza 💪";
    case "flacido":   return "Glúteo flácido — precisa de firmeza 💪";
    case "mais":      return "Glúteo pronto a crescer mais 💪";
    default:          return "O seu plano está pronto 💪";
  }
}
function textoResultado(q1?: string, q3?: string, q4?: string, q5?: string) {
  const dor = q3 === "sem-resultado"
    ? "O problema não é o seu corpo: é que o movimento vai para as pernas e para a lombar — e não para o glúteo. "
    : q3 === "desisti"
    ? "Desistir é o mais comum: a primeira semana é dura porque o glúteo ainda está adormecido. "
    : "Começar do zero é a melhor posição: não tem vícios de postura a corrigir. ";
  const tempo = q4 === "10" ? "No seu tempo de 10 min há uma rotina curta e eficiente. " : q4 === "20" ? "Vinte minutos é o sweet spot deste plano. " : "Com 30 minutos vai poder incluir a versão ginásio. ";
  const desejo = q5 === "roupa" ? "para começar a usar as calças que estão no armário." :
                 q5 === "praia" ? "para se sentir bem à beira-mar ou na piscina." :
                 q5 === "bonita" ? "para se sentir bonita e segura no seu corpo." :
                 "para sentir tudo isto ao mesmo tempo.";
  const _q1 = q1; void _q1;
  return `${dor}${tempo}O seu plano usa a ordem certa dos exercícios ${desejo}`;
}

export default function Oferta() {
  const r = lerRespostas();
  const [showSticky, setSticky] = useState(false);
  const [preco, setPreco] = useState(precoAtual());
  const [t, setT] = useState(restante());

  useEffect(() => {
    const on = () => setSticky(window.scrollY > 500);
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const i = setInterval(() => { setT(restante()); setPreco(precoAtual()); }, 1000);
    return () => clearInterval(i);
  }, []);

  const exp = expirada();

  return (
    <>
      <Urgencia />
      <div className="wrap">
        <div className="topo-logo"><span className="pt">🍑</span> Bumbum Empinado</div>

        {/* ===== Resultado ===== */}
        <Reveal>
          <div className="resultado">
            <div className="tag">O SEU RESULTADO</div>
            <h2>{tituloGluteo(r.q1)}</h2>
            <p>{textoResultado(r.q1, r.q3, r.q4, r.q5)}</p>
          </div>
        </Reveal>

        <Reveal>
          <Link to="/pagamento" className="cta">QUERO O MEU PLANO ▸</Link>
          <p className="cta-sub">🔒 Pagamento seguro e-Mola / M-Pesa • Entrega imediata no WhatsApp</p>
        </Reveal>

        {/* ===== Dor ===== */}
        <div className="sec">
          <Reveal>
            <p className="hint">ISTO ACONTECE CONSIGO?</p>
            <h2>As 5 coisas que doem todos os dias</h2>
            <ul className="lista-dor">
              <li>Evita calças justas e vestidos colados.</li>
              <li>Agacha há meses, mas só as pernas crescem.</li>
              <li>Sente dor na lombar quando treina em casa.</li>
              <li>Tem vergonha no espelho ou na praia.</li>
              <li>Não tem tempo nem dinheiro para ginásio e personal.</li>
            </ul>
          </Reveal>
        </div>

        {/* ===== Mecanismo ===== */}
        <Reveal>
          <div className="mecan">
            <p className="hint">O MOTIVO</p>
            <h3>O erro que 9 em cada 10 mulheres cometem</h3>
            <p style={{ marginTop: 10, color: "#f1e1ea", fontSize: 15 }}>
              A maioria começa pelo agachamento — e o esforço vai todo para as coxas e para a lombar. O glúteo não é ativado antes, por isso não cresce. O plano de 21 dias usa a <b style={{ color: "#ffc83d" }}>ordem certa</b>: ativar primeiro, só depois construir, e no fim esculpir.
            </p>
            <div className="semanas">
              <div className="semana"><div className="n">1</div><div className="t">Ativar</div><p>Acordar o glúteo que está desligado.</p></div>
              <div className="semana"><div className="n">2</div><div className="t">Construir</div><p>Volume e carga progressiva.</p></div>
              <div className="semana"><div className="n">3</div><div className="t">Esculpir</div><p>Forma redonda e firme.</p></div>
            </div>
          </div>
        </Reveal>

        {/* ===== Exercícios ===== */}
        <div className="sec">
          <Reveal>
            <p className="hint">OS EXERCÍCIOS</p>
            <h2>5 movimentos simples. Resultados reais.</h2>
            <div className="ex-grid">
              {[
                ["/img/exercicio-ponte.webp", "Ponte de glúteo"],
                ["/img/exercicio-sumo.webp", "Agachamento sumô"],
                ["/img/exercicio-coice.webp", "Coice (kickback)"],
                ["/img/exercicio-abducao.webp", "Abdução lateral"],
                ["/img/exercicio-afundo.webp", "Afundo / passada"],
              ].map(([src, nome]) => (
                <div className="ex-cel" key={nome}>
                  <img src={src} alt={nome} loading="lazy" />
                  <div className="n">{nome}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* ===== CTA meio ===== */}
        <Reveal>
          <Link to="/pagamento" className="cta rosa">COMEÇAR O MEU PLANO ▸</Link>
        </Reveal>

        {/* ===== O que recebe ===== */}
        <div className="sec">
          <Reveal>
            <div className="produto">
              <p className="hint">O QUE VAI RECEBER HOJE</p>
              <h2 style={{ color: "#ffc83d" }}>{CONFIG.nomeProduto}</h2>
              <img src="/img/mockup-produto.webp" alt="Mockup do produto" loading="lazy" />
              <div className="itens">
                <div className="item"><span className="ok">✓</span><div><b>Plano de 21 dias passo a passo</b><span className="v">Valor: 400 MT</span></div></div>
                <div className="item"><span className="ok">✓</span><div><b>Vídeos curtos de cada exercício</b><span className="v">Valor: 300 MT</span></div></div>
                <div className="item"><span className="ok">✓</span><div><b>Versão casa + versão ginásio</b><span className="v">Valor: 200 MT</span></div></div>
                <div className="item"><span className="ok">✓</span><div><b>Guia de alimentação moçambicana (matapa, feijão, ovos, peixe, amendoim)</b><span className="v">Valor: 250 MT</span></div></div>
                <div className="item"><span className="ok">✓</span><div><b>BÓNUS: treino de 10 min para dias corridos</b><span className="v">Valor: 150 MT</span></div></div>
                <div className="item"><span className="ok">✓</span><div><b>BÓNUS: checklist de postura (nada de dor na lombar)</b><span className="v">Valor: 100 MT</span></div></div>
              </div>
              <p style={{ marginTop: 16, fontSize: 14, color: "#ff9ac4" }}>Total: <s>1.400 MT</s> — hoje por apenas…</p>
            </div>
          </Reveal>
        </div>

        {/* ===== Preço ===== */}
        <Reveal>
          <div className="preco-box">
            <p className="de">{CONFIG.precoAntigo} {CONFIG.moeda}</p>
            <div className="por">{preco}<small>{CONFIG.moeda}</small></div>
            <p className="dia">Pagamento único • menos de 11 MT por dia</p>
            {!exp && <p className="conta">⏰ Oferta termina em <b>{formatar(t)}</b></p>}
            <Link to="/pagamento" className="cta">QUERO O MEU BUMBUM EMPINADO ▸</Link>
            <p className="cta-sub" style={{ color: "#fff" }}>🔒 Pagamento seguro e-Mola / M-Pesa</p>
          </div>
        </Reveal>

        {/* ===== Depoimentos ===== */}
        <div className="sec">
          <Reveal>
            <p className="hint">O QUE DIZEM</p>
            <h2>Mulheres como você</h2>
            {CONFIG.depoimentos.map((d) => (
              <div className="dep" key={d.nome}>
                <div className="cab">
                  <img src={d.avatar} alt={d.nome} loading="lazy" />
                  <div>
                    <b>{d.nome}</b>
                    <span className="c">{d.cidade}</span>
                    <div className="st">★★★★★</div>
                  </div>
                </div>
                <p>“{d.texto}”</p>
              </div>
            ))}
            <p className="pequeno">Exemplos ilustrativos enquanto recolhemos os relatos de novas clientes.</p>
          </Reveal>
        </div>

        {/* ===== Garantia ===== */}
        <Reveal>
          <div className="garantia">
            <div className="sel">✓</div>
            <div>
              <b>Garantia de 7 dias.</b>
              <p style={{ marginTop: 6, fontSize: 14, color: "#f1e1ea" }}>Se não gostar, basta mandar uma mensagem no WhatsApp e devolvemos o seu dinheiro. Sem perguntas.</p>
            </div>
          </div>
        </Reveal>

        {/* ===== FAQ ===== */}
        <div className="sec">
          <Reveal>
            <p className="hint">PERGUNTAS FREQUENTES</p>
            <h2>As dúvidas mais comuns</h2>
            <Faq />
          </Reveal>
        </div>

        {/* ===== CTA final ===== */}
        <Reveal>
          <Link to="/pagamento" className="cta">COMEÇAR AGORA — {preco} {CONFIG.moeda}</Link>
          <p className="cta-sub">⭐ +3.000 mulheres já fizeram o teste  •  Garantia de 7 dias</p>
        </Reveal>

        <p className="rodape">{avisoEtico}</p>
      </div>

      {/* sticky bottom */}
      <div className={`stickyCta ${showSticky ? "on" : ""}`}>
        <div className="inner">
          <Link to="/pagamento" className="cta">QUERO O MEU PLANO — {preco} {CONFIG.moeda}</Link>
        </div>
      </div>
    </>
  );
}

function Faq() {
  const [abra, setAbra] = useState<number | null>(0);
  const itens: { q: string; a: string }[] = [
    { q: "Funciona para quem é magra?", a: "Sim. O programa foi feito para quem quer VOLUME e firmeza. Começa a ativar o glúteo que não está a crescer e junta uma alimentação simples para ajudar." },
    { q: "Preciso de ginásio ou aparelhos?", a: "Não. O programa é em casa, sem aparelhos. Inclui também a versão ginásio, se quiser." },
    { q: "Em quanto tempo vou ver diferença?", a: "A maioria nota o glúteo mais firme nas primeiras 2 a 3 semanas. Os resultados variam de pessoa para pessoa, de acordo com o treino e a alimentação." },
    { q: "Como recebo o guia?", a: "Pelo WhatsApp, assim que o pagamento for confirmado. É um PDF + vídeos curtos de cada exercício." },
    { q: "Como pago?", a: "e-Mola ou M-Pesa, pagamento único. Acesso para sempre." },
  ];
  return <>{itens.map((it, i) => (
    <div className={`faq-item ${abra === i ? "open" : ""}`} key={i}>
      <button className="faq-q" onClick={() => setAbra(abra === i ? null : i)}>
        <span>{it.q}</span><span className="ic">+</span>
      </button>
      <div className="faq-a">{it.a}</div>
    </div>
  ))}</>;
}
