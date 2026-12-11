import { useEffect, useState } from "react";
import { CONFIG, IMAGENS, TESTEMUNHOS } from "../config";
import VSL from "../components/VSL";
import { Estrelas, Logo } from "../components/Decor";
import { IDADES, PERFIS, isIdade, isPerfil, lerRespostas, type Idade, type Perfil } from "../lib/quiz";
// O botão de compra leva direto ao checkout.
const CHECKOUT = "https://checkout.escalepay.com/1317348";
const irParaPagamento = () => window.location.assign(CHECKOUT);
import { evento } from "../lib/track";
import { fimOferta } from "../lib/oferta";

function lerContexto(): { perfil?: Perfil; idade?: Idade } {
  const q = new URLSearchParams(window.location.search);
  const guardado = lerRespostas();
  const perfil = q.get("perfil") ?? guardado.perfil;
  const idade = q.get("idade") ?? guardado.idade;
  return { perfil: isPerfil(perfil) ? perfil : undefined, idade: isIdade(idade) ? idade : undefined };
}

// Oferta desta cliente (8 dias desde a 1.ª visita; ver src/lib/oferta.ts)
const FIM = fimOferta();
const ATIVA = Date.now() < FIM;
const PRECO = `${ATIVA ? CONFIG.preco : CONFIG.precoAntigo} ${CONFIG.moeda}`;
const PRECO_ANTIGO = `${CONFIG.precoAntigo} ${CONFIG.moeda}`;
const POUPA = CONFIG.precoAntigo - CONFIG.preco;
const DESCONTO = Math.round((POUPA / CONFIG.precoAntigo) * 100);
const PROMO = ATIVA && POUPA > 0 ? CONFIG.promocao : "";

const faltam = () => Math.max(0, FIM - Date.now());

/** Contagem decrescente REAL até ao fim da oferta desta cliente. Nunca recomeça. */
function Contagem() {
  const [ms, setMs] = useState(faltam);
  useEffect(() => {
    if (!ATIVA) return;
    const id = window.setInterval(() => {
      const m = faltam();
      setMs(m);
      if (m <= 0) window.location.reload(); // acabou: recarrega já com o preço normal
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const dois = (n: number) => String(n).padStart(2, "0");
  const blocos: [string, string][] = [
    [String(d), d === 1 ? "dia" : "dias"],
    [dois(Math.floor((s % 86400) / 3600)), "horas"],
    [dois(Math.floor((s % 3600) / 60)), "min"],
    [dois(s % 60), "seg"],
  ];
  return (
    <span className="relative mt-3 block">
      <span className="block text-center text-[12px] font-black uppercase tracking-[.14em] text-[#FF5A6E]">
        ⏰ Este preço acaba em
      </span>
      <span className="mt-1.5 flex justify-center gap-1.5">
        {blocos.map(([n, l]) => (
          <span key={l} className="flex w-[58px] flex-col items-center rounded-lg bg-white/[.07] py-1 ring-1 ring-white/10">
            <span className="text-[1.35rem] font-black tabular-nums leading-none text-white">{n}</span>
            <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-white/50">{l}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

export default function Oferta() {
  const [{ perfil, idade }] = useState(lerContexto);
  const perfilNome = perfil ? PERFIS[perfil].nome : undefined;
  const faixa = idade ? IDADES[idade].faixa : undefined;
  const [mostrarBarra, setMostrarBarra] = useState(false);
  const [botaoVideo, setBotaoVideo] = useState(CONFIG.mostrarBotaoAposSegundos <= 0);

  useEffect(() => {
    document.title = "Noites Tranquilas — Plano de 7 Dias para o Bebé Dormir Melhor";
    evento("ViewContent");
    window.scrollTo(0, 0);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setMostrarBarra(max > 0 && window.scrollY / max >= 0.12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    let t: number | undefined;
    if (CONFIG.mostrarBotaoAposSegundos > 0) {
      t = window.setTimeout(() => setBotaoVideo(true), CONFIG.mostrarBotaoAposSegundos * 1000);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (t) window.clearTimeout(t);
    };
  }, []);

  const Botao = ({ texto = "QUERO O MEU BEBÉ A DORMIR" }: { texto?: string }) => (
    <div className="mt-9">
      {/* CTA estilo Black Friday: cartão preto com moldura dourada + botão dourado */}
      <button
        onClick={irParaPagamento}
        aria-label={`${texto} — ${PRECO}`}
        className="cta-bf relative block w-full rounded-[22px] p-[2px] text-left transition active:scale-[.98]"
      >
        {/* selo do desconto */}
        {PROMO && <span className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#E0263C] px-4 py-1 text-[12px] font-black uppercase tracking-[.12em] text-white shadow-[0_6px_18px_-4px_rgba(224,38,60,.8)] ring-2 ring-black">
          🔥 {PROMO} · -{DESCONTO}%
        </span>}

        <span className="relative block overflow-hidden rounded-[20px] bg-[radial-gradient(120%_90%_at_50%_0%,#2A2440_0%,#0B0A12_60%)] px-4 pb-4 pt-6">
          {/* preço */}
          <span className="relative flex items-end justify-center gap-3">
            {PROMO && (
              <span className="mb-1.5 text-base font-extrabold text-white/50 line-through decoration-[#E0263C] decoration-2">
                {PRECO_ANTIGO}
              </span>
            )}
            <span className="bg-gradient-to-b from-[#FFE9A8] to-[#F2B33D] bg-clip-text text-[2.6rem] font-black leading-none text-transparent drop-shadow-[0_2px_12px_rgba(245,196,81,.45)]">
              {PRECO}
            </span>
          </span>
          <span className="relative mt-1 block text-center text-[13px] font-extrabold uppercase tracking-wider text-[#FFD978]">
            {PROMO ? `Poupa ${POUPA} ${CONFIG.moeda} · pagamento único` : "Pagamento único"}
          </span>
          <Contagem />

          {/* botão */}
          <span className="relative mt-3.5 block">
          <span className="cta-clique cta-brilho relative flex min-h-[62px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#FFE08A] via-[#F5C451] to-[#E2A22E] px-4 text-black shadow-[inset_0_-3px_0_rgba(0,0,0,.18),inset_0_2px_0_rgba(255,255,255,.6)]">
            <span className="text-center text-[1.12rem] font-black uppercase leading-tight tracking-wide">{texto}</span>
            <svg viewBox="0 0 24 24" className="cta-seta h-6 w-6 shrink-0 fill-none stroke-black stroke-[3]" aria-hidden>
              <path d="M5 12h13M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {/* onda no sítio do toque */}
            <span className="cta-onda pointer-events-none absolute bottom-1 right-9 h-12 w-12 rounded-full bg-white" aria-hidden />
          </span>
            {/* dedo a carregar no botão */}
            <span className="cta-dedo pointer-events-none absolute -bottom-4 right-6 z-10 origin-top text-[2.4rem] leading-none drop-shadow-[0_6px_8px_rgba(0,0,0,.65)]" aria-hidden>
              👆
            </span>
          </span>
          <span className="relative mt-7 flex items-center justify-center gap-1.5 text-center text-[13.5px] font-extrabold text-white">
            Toque aqui e receba o plano imediatamente
          </span>
          <span className="relative mt-0.5 block text-center text-[12px] font-bold text-white/55">
            Pague com M-Pesa ou e-Mola
          </span>
        </span>
      </button>
      <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] font-bold opacity-80">
        <span>🔒 Pagamento seguro</span>
        <span>💬 Recebe no WhatsApp</span>
        <span>🛡️ Garantia 7 dias</span>
      </p>
    </div>
  );

  const temProvas = TESTEMUNHOS.length > 0;

  return (
    <div className="min-h-screen bg-creme pb-28">
      {/* Faixa da promoção */}
      {PROMO && (
        <div className="bg-lua px-3 py-2 text-center text-[13px] font-extrabold uppercase tracking-wide text-noite">
          🎁 {PROMO} · <s className="opacity-60">{CONFIG.precoAntigo}</s> → {PRECO}
        </div>
      )}

      {/* ===================== HERO ===================== */}
      <header className="ceu-noite relative overflow-hidden px-4 pb-10 pt-5 text-white">
        <Estrelas />
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-lua/20 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-md">
          <div className="flex justify-center">
            <Logo claro />
          </div>

          {perfilNome && (
            <div className="mx-auto mt-4 w-max max-w-full rounded-full bg-white/10 px-4 py-1.5 text-center text-[13px] font-bold ring-1 ring-white/15">
              ✅ Plano indicado para o <span className="text-lua">{perfilNome}</span>
            </div>
          )}

          <p className="mt-5 text-center text-base font-bold text-[#C9BDF2]">São 3 da manhã. Ele acordou outra vez…</p>
          <h1 className="mt-2 text-center text-[1.85rem] font-black leading-[1.15]">
            Ajude o seu bebé a <span className="text-lua">dormir a noite toda</span> em 7 dias — sem o deixar a chorar sozinho
          </h1>
          <p className="mt-3 text-center text-[1.05rem] leading-relaxed text-white/80">
            Um plano simples, um passo por noite, feito para mamãs moçambicanas{faixa ? <> com bebés de <strong className="text-white">{faixa}</strong></> : null}.
          </p>

          <div className="mt-6">
            <VSL />
          </div>

          {botaoVideo && <Botao />}
        </div>
      </header>

      {/* ===================== DOR ===================== */}
      <section className="bg-white px-4 py-12">
        <div className="mx-auto max-w-md">
          <Kicker>Se esta é a sua noite…</Kicker>
          <h2 className="mt-2 text-center text-[1.6rem] font-black leading-tight">
            Quantas vezes já viu <span className="text-lilas">estas horas</span> no relógio?
          </h2>

          <ol className="relative mt-7 space-y-3 border-l-2 border-dashed border-lilas/40 pl-5">
            {[
              ["21:00", "Finalmente adormeceu… ao colo. Pousa-o devagar no berço."],
              ["23:40", "Acordou. Mais meia hora a embalar."],
              ["01:15", "Outra vez. Já nem sabe se é fome."],
              ["03:05", "Está a chorar. A mamã chora também, baixinho."],
              ["05:30", "Acordado de vez. E o dia ainda nem começou."],
            ].map(([h, t]) => (
              <li key={h} className="relative rounded-2xl bg-creme p-4">
                <span className="absolute -left-[29px] top-5 h-3.5 w-3.5 rounded-full bg-lilas ring-4 ring-white" aria-hidden />
                <span className="font-mono text-sm font-black text-lilas">{h}</span>
                <p className="mt-0.5 text-[1.05rem] leading-snug">{t}</p>
              </li>
            ))}
          </ol>

          <img
            src={IMAGENS.maeCansada}
            alt="Mãe cansada com o bebé ao colo durante a noite"
            width={1080}
            height={1080}
            loading="lazy"
            className="mt-8 aspect-[4/3] w-full rounded-3xl object-cover shadow-lg"
          />

          <h3 className="mt-8 text-center text-xl font-black">E de manhã, a conta chega:</h3>
          <div className="mt-4 grid gap-3">
            {[
              ["😮‍💨", "Acorda mais cansada do que se deitou", "e o café já não chega."],
              ["😣", "A paciência acaba cedo", "e discute por coisas pequenas."],
              ["😢", "O bebé fica rabugento", "e as sestas viram uma confusão."],
              ["💔", "E a culpa não larga", "“o que é que eu estou a fazer de errado?”"],
            ].map(([i, t, d]) => (
              <div key={t} className="flex items-start gap-3 rounded-2xl border border-noite/10 p-4">
                <span className="text-2xl" aria-hidden>
                  {i}
                </span>
                <p className="text-[1.05rem] leading-snug">
                  <strong>{t}</strong> {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== VIRAGEM ===================== */}
      <section className="ceu-noite relative overflow-hidden px-4 py-12 text-white">
        <Estrelas />
        <div className="relative mx-auto max-w-md">
          <Kicker claro>Respire fundo, mamã</Kicker>
          <h2 className="mt-2 text-center text-[1.75rem] font-black leading-tight">
            Não é culpa sua. <span className="text-lua">E tem solução.</span>
          </h2>
          <div className="mt-5 space-y-4 text-[1.08rem] leading-relaxed text-white/85">
            <p>
              Todos nós — adultos e bebés — acordamos várias vezes por noite, entre um ciclo de sono e outro. Nós voltamos a
              dormir sozinhos. <strong className="text-white">O bebé não sabe.</strong>
            </p>
            <p>
              Se ele só adormece <strong className="text-white">ao colo, a mamar ou a embalar</strong>, cada vez que acorda vai
              precisar de si outra vez. Não é birra. É simplesmente como ele aprendeu.
            </p>
          </div>
          {IMAGENS.explicacaoNoite && (
          <img
            src={IMAGENS.explicacaoNoite}
            alt="Bebé a dormir tranquilo no berço, de barriga para cima"
            width={1080}
            height={1080}
            loading="lazy"
            className="mt-6 aspect-[16/10] w-full rounded-3xl object-cover ring-1 ring-white/15"
          />
          )}
          <div className="mt-6 rounded-2xl bg-white/10 p-5 text-center ring-1 ring-white/15">
            <p className="text-lg font-extrabold leading-snug">
              O que aprende, desaprende. 💛
              <br />
              <span className="font-semibold text-white/80">
                Com a rotina certa, o bebé aprende a voltar a dormir — aos poucos e com a mamã sempre por perto.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ===================== SOLUÇÃO ===================== */}
      <section className="px-4 py-12">
        <div className="mx-auto max-w-md">
          <Kicker>Apresentamos</Kicker>
          <h2 className="mt-2 text-center text-[1.75rem] font-black leading-tight">
            Noites Tranquilas
            <span className="block text-lg font-extrabold text-lilas">O Plano de 7 Dias para o bebé dormir melhor</span>
          </h2>
          <img
            src={IMAGENS.mockupProduto}
            alt="Guia Noites Tranquilas no telemóvel e no tablet"
            width={1200}
            height={900}
            loading="lazy"
            className="mt-6 aspect-[4/3] w-full rounded-3xl object-cover shadow-xl"
          />
          <p className="mt-6 text-center text-[1.08rem] leading-relaxed text-noite/85">
            Um guia no telemóvel que lhe diz <strong>exatamente o que fazer em cada noite</strong>. Sem teorias complicadas, sem
            conselhos contraditórios, sem deixar o bebé a chorar sozinho.
          </p>

          {/* Os 7 dias */}
          <h3 className="mt-10 text-center text-xl font-black">Uma noite de cada vez:</h3>
          <div className="mt-5 space-y-2.5">
            {[
              ["Observar", "Usa o Diário do Sono e descobre o padrão do seu bebé."],
              ["Hora certa", "Fixa a hora de deitar que o corpo dele precisa."],
              ["O ritual", "Começa os 5 passos que avisam: “é hora de dormir”."],
              ["Deitar sonolento", "Ele começa a adormecer no berço, consigo ao lado."],
              ["Menos colo", "Troca o embalar pela sua presença: mão no peito, “shh”."],
              ["As 3 da manhã", "Sabe exatamente o que fazer quando ele acorda."],
              ["Rever e ajustar", "Compara com o Dia 1 e vê o quanto já mudou."],
            ].map(([t, d], i) => (
              <div key={t} className="flex items-center gap-4 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-noite/5">
                <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-noite leading-none text-white">
                  <span className="text-[10px] font-bold uppercase text-white/60">Dia</span>
                  <span className="text-lg font-black text-lua">{i + 1}</span>
                </span>
                <p className="text-[1.02rem] leading-snug">
                  <strong>{t}.</strong> {d}
                </p>
              </div>
            ))}
          </div>

          <Botao />
        </div>
      </section>

      {/* ===================== ANTES / DEPOIS ===================== */}
      <section className="bg-white px-4 py-12">
        <div className="mx-auto max-w-md">
          <Kicker>Imagine a diferença</Kicker>
          <h2 className="mt-2 text-center text-[1.6rem] font-black leading-tight">As suas noites, antes e depois do plano</h2>
          <div className="mt-6 overflow-hidden rounded-3xl ring-1 ring-noite/10">
            <div className="grid grid-cols-2 text-center text-sm font-black uppercase tracking-wide">
              <div className="bg-[#FCE9E1] py-3 text-[#B5502A]">Hoje</div>
              <div className="bg-[#E4F4EA] py-3 text-[#23794A]">Com o plano</div>
            </div>
            {[
              ["Horas a embalar", "Ritual calmo de 15–30 min"],
              ["Acorda 4, 5 vezes", "Acorda menos e volta a dormir"],
              ["Cada dia é diferente", "Horas certas, bebé mais calmo"],
              ["Conselhos que se contradizem", "Um plano claro, noite a noite"],
              ["Mamã esgotada e culpada", "Mamã com energia e confiança"],
            ].map(([a, d]) => (
              <div key={a} className="grid grid-cols-2 border-t border-noite/10 text-[0.98rem] leading-snug">
                <p className="flex gap-1.5 bg-[#FFF7F3] p-3 text-noite/70">
                  <span aria-hidden>✕</span>
                  {a}
                </p>
                <p className="flex gap-1.5 bg-[#F5FBF7] p-3 font-bold">
                  <span className="text-[#23794A]" aria-hidden>
                    ✓
                  </span>
                  {d}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-sm text-noite/60">Cada bebé tem o seu ritmo — a constância faz a diferença.</p>
        </div>
      </section>

      {/* ===================== O QUE RECEBE ===================== */}
      <section className="px-4 py-12">
        <div className="mx-auto max-w-md">
          <Kicker>Tudo o que recebe hoje</Kicker>
          <h2 className="mt-2 text-center text-[1.6rem] font-black leading-tight">Dentro do guia Noites Tranquilas</h2>
          <ul className="mt-6 space-y-2.5">
            {[
              ["🗓️", "O Plano de 7 Dias", "o que fazer em cada noite, passo a passo"],
              ["📊", "Tabela do sono por idade (0–3 anos)", "sestas e hora de deitar certas"],
              ["🌙", "Ritual da hora de dormir em 5 passos", "o sinal que o corpo dele entende"],
              ["🤱", "Como tirar o colo (ou o mamar) para adormecer", "aos poucos, com carinho"],
              ["⚠️", "Os 7 erros que fazem o bebé acordar mais", "e como evitá-los"],
              ["⏰", "O que fazer às 3 da manhã", "6 passos para ele voltar a dormir"],
              ["🛏️", "Sono seguro", "o essencial para dormir em segurança"],
            ].map(([i, t, d]) => (
              <li key={t} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-noite/5">
                <span className="text-2xl" aria-hidden>
                  {i}
                </span>
                <p className="text-[1.02rem] leading-snug">
                  <strong>{t}</strong>
                  <span className="block text-noite/70">{d}</span>
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-center text-sm font-black uppercase tracking-widest text-lilas">+ 2 bónus incluídos</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[
              ["📒", "Diário do Sono", "veja o progresso noite a noite"],
              ["🎶", "Ruído branco e canções", "como usar para acalmar o bebé"],
            ].map(([i, t, d]) => (
              <div key={t} className="relative rounded-2xl border-2 border-dashed border-lilas/50 bg-lilas-claro p-4 text-center">
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-lilas px-2.5 py-0.5 text-[11px] font-black uppercase text-white">
                  Grátis
                </span>
                <div className="text-3xl" aria-hidden>
                  {i}
                </div>
                <p className="mt-1 font-extrabold leading-tight">{t}</p>
                <p className="mt-1 text-sm leading-snug text-noite/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PROVAS (só se houver reais) ===================== */}
      {temProvas && (
        <section className="bg-white px-4 py-12">
          <div className="mx-auto max-w-md">
            <h2 className="text-center text-[1.6rem] font-black leading-tight">O que dizem as mamãs</h2>
            <div className="mt-6 space-y-3">
              {TESTEMUNHOS.map((t, i) => (
                <figure key={t.nome + i} className="rounded-2xl bg-creme p-4">
                  <p className="text-lua" aria-hidden>
                    ★★★★★
                  </p>
                  <blockquote className="mt-1 text-[1.05rem] leading-relaxed">“{t.texto}”</blockquote>
                  <figcaption className="mt-3 flex items-center gap-3 text-base font-bold">
                    {t.foto && <img src={t.foto} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-full object-cover" />}
                    <span>
                      {t.nome} <span className="font-normal text-noite/70">· {t.cidade}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===================== OFERTA ===================== */}
      <section id="oferta" className="ceu-noite relative overflow-hidden px-4 py-12 text-white">
        <Estrelas />
        <div className="relative mx-auto max-w-md">
          <div className="relative rounded-[28px] bg-white p-6 pt-9 text-center text-noite shadow-[0_30px_60px_-15px_rgba(0,0,0,.6)]">
            {PROMO && (
              <span className="absolute -top-4 left-1/2 w-max -translate-x-1/2 rounded-full bg-[#E8573F] px-4 py-1.5 text-[13px] font-black uppercase tracking-wide text-white shadow-lg">
                🔥 {PROMO}
              </span>
            )}
            <p className="text-sm font-black uppercase tracking-widest text-lilas">Noites Tranquilas · Plano de 7 Dias</p>

            <ul className="mx-auto mt-4 max-w-[17rem] space-y-1.5 text-left text-[0.98rem]">
              {["Plano de 7 Dias completo", "Tabela do sono 0–3 anos", "Ritual + método sem lágrimas", "Bónus: Diário do Sono", "Bónus: ruído branco e canções", "Acesso para sempre no telemóvel"].map(
                (x) => (
                  <li key={x} className="flex gap-2">
                    <span className="font-black text-[#23794A]" aria-hidden>
                      ✓
                    </span>
                    {x}
                  </li>
                ),
              )}
            </ul>

            <div className="mt-6 border-t border-dashed border-noite/15 pt-5">
              {PROMO && (
                <p className="text-base text-noite/60">
                  Preço normal: <s className="font-bold">{PRECO_ANTIGO}</s>
                </p>
              )}
              <p className="mt-1 text-sm font-bold text-noite/70">{PROMO ? "Hoje, na promoção:" : "Hoje:"}</p>
              <p className="mt-1 text-[3.6rem] font-black leading-none tracking-tight text-noite">
                {ATIVA ? CONFIG.preco : CONFIG.precoAntigo}
                <span className="ml-1 text-2xl">{CONFIG.moeda}</span>
              </p>
              {PROMO && (
                <span className="mt-3 inline-block rounded-full bg-[#E4F4EA] px-3 py-1 text-sm font-black text-[#23794A]">
                  Poupa {POUPA} {CONFIG.moeda} ({DESCONTO}% de desconto)
                </span>
              )}
              <p className="mt-3 text-sm text-noite/60">Pagamento único · sem mensalidades</p>
            </div>

            <Botao texto="SIM! QUERO NOITES TRANQUILAS" />
          </div>
        </div>
      </section>

      {/* ===================== GARANTIA ===================== */}
      <section className="px-4 py-12">
        <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-noite/5">
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#FFD978] to-[#F2B33D] leading-none shadow-lg ring-4 ring-lua/30">
            <span className="text-3xl font-black">7</span>
            <span className="text-[11px] font-black tracking-widest">DIAS</span>
          </div>
          <h2 className="mt-4 text-2xl font-black">Risco zero para si</h2>
          <p className="mt-2 text-[1.05rem] leading-relaxed text-noite/80">
            Siga o plano durante 7 dias. Se achar que não ajudou, mande-nos uma mensagem e <strong>devolvemos o seu dinheiro</strong>.
            Sem perguntas.
          </p>
        </div>
      </section>

      {/* ===================== FAQ ===================== */}
      <section className="px-4 pb-4">
        <div className="mx-auto max-w-md">
          <h2 className="text-center text-[1.6rem] font-black leading-tight">Perguntas frequentes</h2>
          <div className="mt-6">
            <FAQ
              itens={[
                ["Como recebo o guia?", "No WhatsApp, logo após confirmarmos o pagamento por M-Pesa ou e-Mola. Pode começar hoje à noite."],
                ["Serve para a idade do meu bebé?", "Sim. É para bebés dos 0 aos 3 anos, com uma tabela do sono para cada idade."],
                ["Vou ter de o deixar a chorar sozinho?", "Não. O método é gradual e com carinho — fica sempre perto dele."],
                ["Preciso de imprimir?", "Não. Lê tudo no telemóvel."],
                ["Em quanto tempo vejo diferença?", "Cada bebé é único. Muitas mamãs notam diferença em poucos dias quando seguem a rotina com constância."],
                [
                  "E se o bebé estiver doente?",
                  "Este guia é sobre rotinas de sono. Se o bebé tem febre, dor, ronca muito ou tem alguma dúvida de saúde, procure o pediatra.",
                ],
              ]}
            />
          </div>
        </div>
      </section>

      {/* ===================== FECHO ===================== */}
      <section className="px-4 pt-10">
        <div className="mx-auto max-w-md">
          <img
            src={IMAGENS.maeDescansada}
            alt="Mãe descansada e feliz de manhã ao lado do bebé"
            width={1080}
            height={1080}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg"
          />
          <h2 className="mt-6 text-center text-[1.6rem] font-black leading-tight">
            Daqui a 7 noites, pode estar a acordar <span className="text-lilas">assim.</span>
          </h2>
          <div className="mt-6 grid gap-3">
            <div className="rounded-2xl border border-noite/10 bg-white p-4">
              <p className="text-sm font-black uppercase tracking-wide text-noite/50">Opção 1</p>
              <p className="mt-1 text-[1.02rem] leading-snug text-noite/75">
                Fechar esta página e continuar a ver as 3 da manhã no relógio, à espera que passe sozinho.
              </p>
            </div>
            <div className="rounded-2xl border-2 border-lua bg-[#FFF6DF] p-4">
              <p className="text-sm font-black uppercase tracking-wide text-[#A9741A]">Opção 2</p>
              <p className="mt-1 text-[1.02rem] font-bold leading-snug">
                Começar hoje à noite, com um plano claro — por {PRECO} e com 7 dias de garantia.
              </p>
            </div>
          </div>
          <Botao texto="QUERO COMEÇAR HOJE À NOITE" />
        </div>
      </section>

      <footer className="mx-auto mt-12 max-w-md border-t border-noite/10 px-4 pt-6 text-center text-sm leading-relaxed text-noite/70">
        <p>
          Noites Tranquilas é um guia informativo sobre rotinas de sono do bebé e não substitui o acompanhamento médico. Em caso de
          dúvida sobre a saúde do seu bebé, consulte sempre um profissional de saúde.
        </p>
        <p className="mt-3">
          Contacto:{" "}
          <a className="inline-flex min-h-[48px] items-center font-bold text-lilas underline" href={`https://wa.me/${CONFIG.whatsapp}`}>
            WhatsApp
          </a>
        </p>
        <p className="mt-2">© {new Date().getFullYear()} Noites Tranquilas</p>
      </footer>

      {/* Barra de compra fixa */}
      <div
        className={`fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-noite/95 px-4 py-3 backdrop-blur transition-transform duration-300 ${
          mostrarBarra ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!mostrarBarra}
      >
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="leading-tight text-white">
            {PROMO && <p className="text-xs text-white/60 line-through">{PRECO_ANTIGO}</p>}
            <p className="text-xl font-black text-lua">{PRECO}</p>
          </div>
          <button
            tabIndex={mostrarBarra ? 0 : -1}
            onClick={irParaPagamento}
            className="cta-batida cta-brilho min-h-[54px] flex-1 rounded-2xl bg-gradient-to-b from-[#FFD978] to-[#F2B33D] px-4 text-base font-black text-noite active:scale-[.98]"
          >
            SIM, QUERO JÁ! <span className="cta-seta inline-block">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Kicker({ children, claro = false }: { children: React.ReactNode; claro?: boolean }) {
  return (
    <p className={`text-center text-[13px] font-black uppercase tracking-[0.18em] ${claro ? "text-lua" : "text-lilas"}`}>{children}</p>
  );
}

function FAQ({ itens }: { itens: [string, string][] }) {
  return (
    <div className="space-y-3">
      {itens.map(([p, r]) => (
        <details key={p} className="group rounded-2xl bg-white shadow-sm ring-1 ring-noite/5">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[1.05rem] font-extrabold">
            {p}
            <span className="text-2xl text-lilas transition group-open:rotate-45" aria-hidden>
              +
            </span>
          </summary>
          <p className="px-4 pb-4 text-[1.02rem] leading-relaxed text-noite/80">{r}</p>
        </details>
      ))}
    </div>
  );
}
