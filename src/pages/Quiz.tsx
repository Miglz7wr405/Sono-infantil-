import { useEffect, useState } from "react";
import { IMAGENS } from "../config";
import { evento } from "../lib/track";
import {
  IDADES,
  PERFIS,
  guardarRespostas,
  lerRespostas,
  nivelDe,
  type Idade,
  type Perfil,
  type Respostas,
} from "../lib/quiz";
import { Logo, Estrelas } from "../components/Decor";

// Ecrãs: 0 capa · 1 P1 · 2 P2 · 3 P3 · 4 explicação · 5 P4 · 6 explicação · 7 P5 · 8 a analisar · 9 resultado
const TOTAL_PASSOS = 7;
const ANALISAR = 8;
const RESULTADO = 9;

type Opcao = { label: string; emoji: string; aplicar: (r: Respostas) => Respostas };

const P2: Opcao[] = [
  { emoji: "🌙", label: "1 a 2 vezes", aplicar: (r) => ({ ...r, acordares: "1-2" }) },
  { emoji: "😮‍💨", label: "3 a 4 vezes", aplicar: (r) => ({ ...r, acordares: "3-4" }) },
  { emoji: "😫", label: "5 vezes ou mais", aplicar: (r) => ({ ...r, acordares: "5+" }) },
  { emoji: "😩", label: "Já perdi a conta", aplicar: (r) => ({ ...r, acordares: "perdi" }) },
];

const p3 = (label: string, emoji: string, perfil: Perfil): Opcao => ({
  label,
  emoji,
  aplicar: (r) => ({ ...r, perfil, adormece: label }),
});
const P3: Opcao[] = [
  p3("A mamar (peito ou biberão)", "🍼", "mamachupeta"),
  p3("Ao colo / a embalar", "🤱", "colo"),
  p3("Só na nossa cama", "🛏️", "colo"),
  p3("Sozinho, no berço", "👶", "rotina"),
];

const desejo = (label: string, emoji: string): Opcao => ({ label, emoji, aplicar: (r) => ({ ...r, desejo: label }) });
const P4: Opcao[] = [
  desejo("Eu finalmente descansava e tinha energia de dia", "☀️"),
  desejo("Deixava de discutir ou ficar irritada por cansaço", "💛"),
  desejo("Tinha tempo e cabeça para mim e para a família", "👨‍👩‍👧"),
  desejo("Parava de me sentir culpada e perdida", "🤍"),
];

const interesse = (label: string, emoji: string): Opcao => ({ label, emoji, aplicar: (r) => ({ ...r, interesse: label }) });
const P5: Opcao[] = [interesse("Sim, quero ver o meu plano!", "✨"), interesse("Sim, mas tenho algumas dúvidas", "🤔")];

const IDADE_OPCOES: { valor: Idade; label: string }[] = [
  { valor: "0-6", label: "0 a 6 meses" },
  { valor: "6-12", label: "6 a 12 meses" },
  { valor: "1-2", label: "1 a 2 anos" },
  { valor: "2-3", label: "2 a 3 anos" },
];

export default function Quiz() {
  const [ecra, setEcra] = useState(0);
  const [resp, setResp] = useState<Respostas>(() => lerRespostas());
  const [escolhido, setEscolhido] = useState<string | null>(null);

  // Botão "voltar" do telemóvel também recua no quiz
  useEffect(() => {
    history.replaceState({ ecra: 0 }, "");
    const onPop = (e: PopStateEvent) => setEcra(typeof e.state?.ecra === "number" ? e.state.ecra : 0);
    window.addEventListener("popstate", onPop);
    evento("ViewContent");
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [ecra]);

  function irPara(n: number) {
    history.pushState({ ecra: n }, "");
    setEcra(n);
    setEscolhido(null);
  }

  function voltar() {
    if (ecra > 0) history.back();
  }

  function responder(chave: string, nova: Respostas) {
    if (escolhido) return;
    setEscolhido(chave);
    setResp(nova);
    guardarRespostas(nova);
    window.setTimeout(() => irPara(ecra + 1), 220);
  }

  const passo = ecra >= 1 && ecra <= TOTAL_PASSOS ? ecra : null;

  return (
    <div className="min-h-screen bg-creme">
      <div className="mx-auto max-w-md px-4 pb-10">
        {ecra > 0 && ecra < ANALISAR && (
          <header className="sticky top-0 z-10 -mx-4 bg-creme/95 px-4 pb-3 pt-3 backdrop-blur">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-lilas-claro" aria-hidden>
              <div
                className="h-full rounded-full bg-lilas transition-all duration-300"
                style={{ width: `${((passo ?? 0) / TOTAL_PASSOS) * 100}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <button
                onClick={voltar}
                className="flex h-12 w-12 items-center justify-center rounded-full text-2xl text-noite active:bg-lilas-claro"
                aria-label="Voltar"
              >
                ←
              </button>
              <Logo />
              <span className="w-12 text-right text-base font-bold text-lilas" aria-label={`Passo ${passo} de ${TOTAL_PASSOS}`}>
                {passo}/{TOTAL_PASSOS}
              </span>
            </div>
          </header>
        )}

        <main key={ecra} className="anim-entrar">
          {ecra === 0 && <Capa onComecar={() => irPara(1)} />}

          {ecra === 1 && (
            <Pergunta titulo="Qual é a idade do seu bebé?" etapa="Para começarmos">
              <div className="grid grid-cols-2 gap-3">
                {IDADE_OPCOES.map((o) => (
                  <button
                    key={o.valor}
                    onClick={() => responder(o.valor, { ...resp, idade: o.valor })}
                    className={`overflow-hidden rounded-2xl border-2 bg-white text-left shadow-sm transition active:scale-[.98] ${
                      escolhido === o.valor ? "border-lilas ring-4 ring-lilas/20" : "border-transparent"
                    }`}
                  >
                    <img src={IMAGENS.idade[o.valor]} alt="" width={300} height={300} className="aspect-square w-full object-cover" />
                    <span className="flex min-h-[48px] items-center justify-center px-2 py-2 text-center text-base font-bold">
                      {o.label}
                    </span>
                  </button>
                ))}
              </div>
            </Pergunta>
          )}

          {ecra === 2 && (
            <Pergunta titulo="Quantas vezes o bebé acorda numa noite normal?">
              <Opcoes lista={P2} escolhido={escolhido} onEscolher={(o) => responder(o.label, o.aplicar(resp))} />
            </Pergunta>
          )}

          {ecra === 3 && (
            <Pergunta titulo="Como é que o bebé costuma adormecer?">
              <Opcoes lista={P3} escolhido={escolhido} onEscolher={(o) => responder(o.label, o.aplicar(resp))} />
            </Pergunta>
          )}

          {ecra === 4 && (
            <Explicacao
              img={IMAGENS.explicacaoNoite}
              titulo="Sabia? 💡"
              texto="A forma como o bebé adormece é a razão nº 1 para ele acordar a meio da noite."
              sub="Todos acordamos entre ciclos de sono. O que muda é a forma como o bebé volta a adormecer — e isso aprende-se."
              onContinuar={() => irPara(5)}
            />
          )}

          {ecra === 5 && (
            <Pergunta titulo="O que mais mudaria na sua vida se o bebé dormisse a noite toda?">
              <Opcoes lista={P4} escolhido={escolhido} onEscolher={(o) => responder(o.label, o.aplicar(resp))} />
            </Pergunta>
          )}

          {ecra === 6 && (
            <Explicacao
              img={IMAGENS.maeDescansada}
              titulo="Imagine isto ☀️"
              texto="Mamãs que resolvem o sono do bebé recuperam o descanso, a paciência e a alegria do dia a dia."
              onContinuar={() => irPara(7)}
            />
          )}

          {ecra === 7 && (
            <Pergunta titulo="Se existisse um plano simples, de 7 dias, que ajuda bebés a dormir melhor SEM os deixar a chorar sozinhos, gostaria de ver o plano para o SEU bebé?">
              <Opcoes lista={P5} escolhido={escolhido} onEscolher={(o) => responder(o.label, o.aplicar(resp))} />
            </Pergunta>
          )}

          {ecra === ANALISAR && <Analisar onFim={() => { evento("Lead"); irPara(RESULTADO); }} />}

          {ecra === RESULTADO && <Resultado resp={resp} onRefazer={() => irPara(1)} />}
        </main>
      </div>
    </div>
  );
}

function Capa({ onComecar }: { onComecar: () => void }) {
  return (
    <div className="pt-4">
      <div className="flex justify-center py-2">
        <Logo />
      </div>
      <div className="relative mt-2 overflow-hidden rounded-3xl shadow-lg">
        <img
          src={IMAGENS.capaQuiz}
          alt="Bebé a dormir tranquilo de barriga para cima no berço"
          width={1080}
          height={1350}
          fetchPriority="high"
          className="aspect-[4/5] max-h-[52vh] w-full object-cover"
        />
      </div>
      <h1 className="mt-6 text-center text-[1.75rem] font-extrabold leading-tight">
        O seu bebé acorda várias vezes durante a noite?
      </h1>
      <p className="mt-3 text-center text-lg leading-relaxed text-noite/80">
        Responda a 5 perguntas rápidas e descubra o <strong className="text-noite">perfil de sono do seu bebé</strong> — e
        o próximo passo para noites mais calmas.
      </p>
      <button
        onClick={onComecar}
        className="mt-6 min-h-[56px] w-full rounded-2xl bg-lua px-6 text-lg font-extrabold text-noite shadow-md transition active:scale-[.98]"
      >
        Começar (leva 1 minuto) →
      </button>
      <p className="mt-3 text-center text-sm text-noite/70">🔒 Grátis · Sem registo · Resultado na hora</p>
    </div>
  );
}

function Pergunta({ titulo, etapa, children }: { titulo: string; etapa?: string; children: React.ReactNode }) {
  return (
    <section className="pt-4">
      {etapa && <p className="text-center text-sm font-bold uppercase tracking-wider text-lilas">{etapa}</p>}
      <h2 className="mb-5 mt-1 text-center text-2xl font-extrabold leading-snug">{titulo}</h2>
      {children}
    </section>
  );
}

function Opcoes({
  lista,
  escolhido,
  onEscolher,
}: {
  lista: Opcao[];
  escolhido: string | null;
  onEscolher: (o: Opcao) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {lista.map((o) => (
        <button
          key={o.label}
          onClick={() => onEscolher(o)}
          className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-left text-[1.05rem] font-bold shadow-sm transition active:scale-[.98] ${
            escolhido === o.label ? "border-lilas bg-lilas-claro ring-4 ring-lilas/20" : "border-transparent"
          }`}
        >
          <span className="text-2xl" aria-hidden>
            {o.emoji}
          </span>
          <span className="flex-1">{o.label}</span>
          <span className="text-lilas" aria-hidden>
            ›
          </span>
        </button>
      ))}
    </div>
  );
}

function Explicacao({
  img,
  titulo,
  texto,
  sub,
  onContinuar,
}: {
  img: string;
  titulo: string;
  texto: string;
  sub?: string;
  onContinuar: () => void;
}) {
  return (
    <section className="pt-4 text-center">
      <img src={img} alt="" width={1080} height={1080} className="aspect-square w-full rounded-3xl object-cover shadow-md" />
      <p className="mt-5 text-lg font-extrabold text-lilas">{titulo}</p>
      <h2 className="mt-1 text-2xl font-extrabold leading-snug">{texto}</h2>
      {sub && <p className="mt-3 text-lg text-noite/80">{sub}</p>}
      <button
        onClick={onContinuar}
        className="mt-6 min-h-[56px] w-full rounded-2xl bg-noite px-6 text-lg font-extrabold text-white shadow-md transition active:scale-[.98]"
      >
        Continuar →
      </button>
    </section>
  );
}

const MSGS = [
  "A analisar as suas respostas…",
  "A identificar o perfil de sono do bebé…",
  "A preparar o seu plano personalizado…",
];

function Analisar({ onFim }: { onFim: () => void }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const inicio = Date.now();
    const id = window.setInterval(() => {
      const p = Math.min(100, Math.round(((Date.now() - inicio) / 3000) * 100));
      setPct(p);
      if (p >= 100) {
        window.clearInterval(id);
        window.setTimeout(onFim, 250);
      }
    }, 50);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const msg = MSGS[Math.min(2, Math.floor(pct / 34))];
  return (
    <section className="flex min-h-[85vh] flex-col items-center justify-center text-center">
      <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-noite shadow-xl">
        <Estrelas />
        <span className="anim-lua text-7xl" aria-hidden>
          🌙
        </span>
      </div>
      <p className="mt-8 text-5xl font-extrabold text-lilas" aria-live="polite">
        {pct}%
      </p>
      <div className="mt-4 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-lilas-claro">
        <div className="h-full rounded-full bg-lua" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-5 text-lg font-bold">{msg}</p>
    </section>
  );
}

function Resultado({ resp, onRefazer }: { resp: Respostas; onRefazer: () => void }) {
  const perfil = resp.perfil ?? "rotina";
  const idade = resp.idade ?? "6-12";
  const nivel = nivelDe(resp.acordares);
  const P = PERFIS[perfil];
  const I = IDADES[idade];
  const larg = { leve: "33%", moderada: "66%", alta: "92%" }[nivel];
  const cor = { leve: "bg-lilas", moderada: "bg-lua", alta: "bg-[#E8804F]" }[nivel];
  const href = `/oferta?perfil=${perfil}&idade=${idade}`;

  return (
    <section className="pt-4">
      <div className="flex justify-center py-2">
        <Logo />
      </div>
      <div className="mt-2 rounded-2xl bg-noite px-4 py-3 text-center text-base font-semibold text-white">
        ✨ Com base nas suas respostas, preparámos isto <strong className="text-lua">para o caso do SEU bebé</strong>.
      </div>
      <img
        src={IMAGENS.resultado}
        alt="Lua e estrelas sobre um bebé a dormir"
        width={1080}
        height={1080}
        className="mt-4 aspect-[4/3] w-full rounded-3xl object-cover shadow-md"
      />
      <p className="mt-5 text-center text-base font-bold uppercase tracking-wider text-lilas">O seu resultado</p>
      <h1 className="mt-1 text-center text-[1.7rem] font-extrabold leading-tight">
        O seu bebé tem o <span className="text-lilas">{P.nome}</span>
      </h1>
      <p className="mt-4 text-lg leading-relaxed">{P.texto}</p>

      <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between text-base font-bold">
          <span>Nível de interrupção do sono</span>
          <span className="capitalize text-lilas">{nivel}</span>
        </div>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-lilas-claro">
          <div className={`h-full rounded-full ${cor}`} style={{ width: larg }} />
        </div>
        <div className="mt-1 flex justify-between text-sm text-noite/70">
          <span>Leve</span>
          <span>Moderada</span>
          <span>Alta</span>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border-l-4 border-lilas bg-lilas-claro p-4 text-lg leading-relaxed">
        👶 Para bebés de <strong>{I.faixa}</strong>, o plano começa por {I.inicio}
      </div>

      <a
        href={href}
        className="mt-6 flex min-h-[60px] w-full items-center justify-center rounded-2xl bg-lua px-6 text-center text-lg font-extrabold text-noite shadow-lg transition active:scale-[.98]"
      >
        VER O MEU PLANO DE 7 DIAS →
      </a>
      <button onClick={onRefazer} className="mt-3 min-h-[48px] w-full text-base font-semibold text-noite/70 underline">
        Refazer o teste
      </button>
      <p className="mt-4 text-center text-sm text-noite/70">
        Este teste é informativo e não substitui a consulta com o pediatra.
      </p>
    </section>
  );
}
