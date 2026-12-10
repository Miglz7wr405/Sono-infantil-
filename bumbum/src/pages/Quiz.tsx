import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { salvarRespostas, lerRespostas } from "../lib/oferta";

type Op = { emo?: string; tx: string; v: string };
type Pergunta = { k: keyof import("../lib/oferta").Respostas; q: string; ops: Op[] };

const PERGUNTAS: Pergunta[] = [
  { k: "q1", q: "Como descreve o seu bumbum hoje?", ops: [
    { emo: "😕", tx: "Caído / sem volume", v: "caido" },
    { emo: "🟫", tx: "Quadrado / sem curvas", v: "quadrado" },
    { emo: "💧", tx: "Flácido / com celulite", v: "flacido" },
    { emo: "🙂", tx: "Já tenho algum, quero mais volume", v: "mais" },
  ]},
  { k: "q2", q: "Qual é a sua idade?", ops: [
    { tx: "18 – 24 anos", v: "18-24" },
    { tx: "25 – 34 anos", v: "25-34" },
    { tx: "35 – 44 anos", v: "35-44" },
    { tx: "45 anos ou mais", v: "45+" },
  ]},
  { k: "q3", q: "Já tentou treinar os glúteos antes?", ops: [
    { emo: "😮‍💨", tx: "Sim, há meses, e não vejo resultado", v: "sem-resultado" },
    { emo: "🤷🏽‍♀️", tx: "Sim, mas desisti a meio", v: "desisti" },
    { emo: "🙋🏽‍♀️", tx: "Nunca tentei a sério", v: "nunca" },
  ]},
  { k: "q4", q: "Quanto tempo tem por dia para treinar?", ops: [
    { emo: "⏱️", tx: "10 minutos", v: "10" },
    { emo: "⏰", tx: "20 minutos", v: "20" },
    { emo: "🕐", tx: "30 minutos ou mais", v: "30" },
  ]},
  { k: "q5", q: "O que mais deseja sentir?", ops: [
    { emo: "👖", tx: "Usar calça justa com confiança", v: "roupa" },
    { emo: "👙", tx: "Ir à praia ou piscina sem vergonha", v: "praia" },
    { emo: "💃", tx: "Sentir-me bonita e desejada", v: "bonita" },
    { emo: "🔥", tx: "Tudo isto", v: "tudo" },
  ]},
];

export default function Quiz() {
  const nav = useNavigate();
  const [passo, setPasso] = useState(-1); // -1 = intro, 0..4 = perguntas, 5 = análise
  const [resp, setResp] = useState(lerRespostas);
  const [prog, setProg] = useState(0);

  // barra "a analisar"
  useEffect(() => {
    if (passo !== 5) return;
    let v = 0;
    const i = setInterval(() => { v += 2; setProg(Math.min(100, v)); if (v >= 100) { clearInterval(i); setTimeout(() => nav("/oferta"), 300); } }, 80);
    return () => clearInterval(i);
  }, [passo, nav]);

  function escolher(k: string, v: string) {
    const novo = { ...resp, [k]: v }; setResp(novo); salvarRespostas(novo);
    setTimeout(() => setPasso((p) => p + 1), 180);
  }

  // intro
  if (passo === -1) {
    return (
      <div className="wrap">
        <div className="topo-logo"><span className="pt">🍑</span> Bumbum Empinado</div>
        <h1 style={{ marginTop: 18 }}>Descubra em <span style={{ color: "#ffc83d" }}>1 minuto</span> porque o seu bumbum não cresce — e o plano certo para o <span style={{ color: "#ff2e7e" }}>SEU</span> corpo</h1>
        <p style={{ color: "#f1e1ea", marginTop: 14, fontSize: 16 }}>Teste grátis • 5 perguntas • resultado na hora.</p>

        <div className="hero-card" style={{ marginTop: 20 }}>
          <img src="/img/hero-ponte.webp" alt="Mulher a treinar glúteos em casa" />
        </div>

        <div style={{ marginTop: 22 }}>
          <button className="cta" onClick={() => setPasso(0)}>COMEÇAR O TESTE ▸</button>
          <p className="cta-sub">⭐ +3.000 mulheres já fizeram o teste</p>
        </div>

        <div className="pequeno" style={{ marginTop: 26 }}>✓ Em casa  •  ✓ 20 min/dia  •  ✓ Sem aparelhos</div>
      </div>
    );
  }

  // análise
  if (passo === 5) {
    const linhas = [
      "A analisar o seu tipo de glúteo…",
      "A escolher os exercícios certos para a sua idade…",
      "A montar o seu plano de 21 dias…",
    ];
    return (
      <div className="wrap analise">
        <div>
          <p className="hint" style={{ textAlign: "center" }}>Aguarde um momento</p>
          <h2>A analisar as suas respostas</h2>
          <div className="analiseBar" style={{ marginTop: 20 }}><span style={{ width: `${prog}%` }} /></div>
          <div style={{ textAlign: "center", marginTop: 8, color: "#ff9ac4", fontWeight: 700 }}>{prog}%</div>
        </div>
        <div className="checks">
          {linhas.map((l, i) => (
            <div key={i} className={prog > (i + 1) * 28 ? "ok" : ""}>
              <span className="v">✓</span><span>{l}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // pergunta
  const p = PERGUNTAS[passo];
  const pct = ((passo + 1) / PERGUNTAS.length) * 100;
  return (
    <div className="wrap">
      <div className="topbar"><span>Pergunta {passo + 1} de {PERGUNTAS.length}</span><span>{Math.round(pct)}%</span></div>
      <div className="bar"><span style={{ width: `${pct}%` }} /></div>
      <h2 style={{ marginTop: 22 }}>{p.q}</h2>
      <div className="escolhas">
        {p.ops.map((o, i) => (
          <button key={o.v} className="opc" style={{ animationDelay: `${i * 60}ms` }} onClick={() => { if (passo === 4) { salvarRespostas({ ...resp, q5: o.v }); setPasso(5); } else escolher(p.k, o.v); }}>
            {o.emo && <span className="emo">{o.emo}</span>}
            <span className="tx">{o.tx}</span>
            <span className="seta">›</span>
          </button>
        ))}
      </div>
    </div>
  );
}
