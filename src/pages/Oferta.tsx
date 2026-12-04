import { useEffect, useState } from "react";
import { CONFIG, IMAGENS, TESTEMUNHOS } from "../config";
import VSL from "../components/VSL";
import { Logo } from "../components/Decor";
import { IDADES, PERFIS, isIdade, isPerfil, lerRespostas, type Idade, type Perfil } from "../lib/quiz";
import { comprar } from "../lib/whatsapp";
import { evento } from "../lib/track";

function lerContexto(): { perfil?: Perfil; idade?: Idade } {
  const q = new URLSearchParams(window.location.search);
  const guardado = lerRespostas();
  const perfil = q.get("perfil") ?? guardado.perfil;
  const idade = q.get("idade") ?? guardado.idade;
  return { perfil: isPerfil(perfil) ? perfil : undefined, idade: isIdade(idade) ? idade : undefined };
}

export default function Oferta() {
  const [{ perfil, idade }] = useState(lerContexto);
  const perfilNome = perfil ? PERFIS[perfil].nome : undefined;
  const [mostrarBarra, setMostrarBarra] = useState(false);
  const [botaoVideo, setBotaoVideo] = useState(CONFIG.mostrarBotaoAposSegundos <= 0);

  useEffect(() => {
    document.title = "Noites Tranquilas — Plano de 7 Dias para o Bebé Dormir Melhor";
    evento("ViewContent");
    window.scrollTo(0, 0);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setMostrarBarra(max > 0 && window.scrollY / max >= 0.3);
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

  const Botao = ({ texto = "QUERO O MEU PLANO DE 7 DIAS →" }: { texto?: string }) => (
    <button
      onClick={() => comprar(perfilNome)}
      className="mt-6 flex min-h-[60px] w-full flex-col items-center justify-center rounded-2xl bg-lua px-5 py-3 text-center text-lg font-extrabold text-noite shadow-lg transition active:scale-[.98]"
    >
      {texto}
      <span className="text-sm font-semibold text-noite/80">
        Apenas {CONFIG.preco} {CONFIG.moeda} · M-Pesa ou e-Mola
      </span>
    </button>
  );

  const temProvas = TESTEMUNHOS.length > 0;
  const metade = Math.ceil(TESTEMUNHOS.length / 2);
  const provasB3 = TESTEMUNHOS.slice(0, metade);
  const provasB9 = TESTEMUNHOS.length > 1 ? TESTEMUNHOS.slice(metade) : TESTEMUNHOS;

  return (
    <div className="min-h-screen bg-creme pb-28">
      {/* Topo + VSL */}
      <div className="bg-noite px-4 pb-8 pt-4 text-white">
        <div className="mx-auto max-w-md">
          <div className="flex justify-center">
            <Logo claro />
          </div>

          {/* BLOCO 1 — Headline + exclusividade */}
          {perfilNome && (
            <div className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-center text-base">
              ✅ Resultado: o seu bebé tem o <strong className="text-lua">{perfilNome}</strong>
            </div>
          )}
          <h1 className="mt-4 text-center text-[1.7rem] font-extrabold leading-tight">
            Como ajudar o seu bebé a dormir a noite toda em <span className="text-lua">7 dias</span> — sem o deixar a chorar
            sozinho
          </h1>
          {perfilNome && (
            <p className="mt-3 text-center text-lg text-white/85">
              Com base nas suas respostas, estes poderão ser os seus resultados.
            </p>
          )}
          <div className="mt-5">
            <VSL />
          </div>
          {botaoVideo && <Botao />}
        </div>
      </div>

      <div className="mx-auto max-w-md px-4">
        {/* BLOCO 2 — Público-alvo + promessa + botão */}
        <Secao>
          <p className="text-xl font-bold leading-relaxed">
            Mamãs que passavam exatamente pelo mesmo — bebé a acordar 4, 5 vezes por noite — já dormem melhor. 💤
          </p>
          <p className="mt-3 text-lg leading-relaxed text-noite/85">
            {idade ? (
              <>
                O Plano Noites Tranquilas foi pensado para bebés como o seu, de <strong>{IDADES[idade].faixa}</strong>: passos
                simples, um dia de cada vez, com carinho.
              </>
            ) : (
              <>
                O Plano Noites Tranquilas foi pensado para bebés dos <strong>0 aos 3 anos</strong>: passos simples, um dia de
                cada vez, com carinho.
              </>
            )}
          </p>
          <Botao />
        </Secao>

        {/* BLOCO 3 — Provas (escondido se não houver testemunhos reais) */}
        {temProvas && (
          <Secao titulo="O que dizem as mamãs">
            <Testemunhos lista={provasB3} />
          </Secao>
        )}

        {/* BLOCO 4 — Bullets de dor */}
        <Secao titulo="Isto parece-lhe familiar?">
          <img
            src={IMAGENS.maeCansada}
            alt="Mãe cansada com o bebé ao colo durante a noite"
            width={1080}
            height={1080}
            loading="lazy"
            className="mb-5 aspect-[4/3] w-full rounded-3xl object-cover shadow-md"
          />
          <Lista
            itens={[
              ["😩", "O bebé acorda 3, 4, 5 vezes por noite e já nem sabe porquê"],
              ["🍼", "Só adormece a mamar ou ao colo — e acorda mal o pousa"],
              ["😴", "Vai trabalhar (ou cuidar da casa) sem ter dormido"],
              ["💬", "Toda a gente dá um conselho diferente e nada resulta"],
              ["💔", "Sente culpa e pergunta-se o que está a fazer de errado"],
            ]}
          />
        </Secao>

        {/* BLOCO 5 — Cutucar problemas + prova + botão */}
        <Secao titulo="O cansaço não fica só na noite…">
          <div className="space-y-4 text-lg leading-relaxed">
            <p>
              <strong>Fica no dia seguinte.</strong> Na paciência que acaba cedo, nas discussões por coisas pequenas, no café
              que já não chega.
            </p>
            <p>
              <strong>E o bebé também sente.</strong> Um bebé que dorme mal fica mais rabugento, chora mais, e as sestas ficam
              uma confusão.
            </p>
            <p>
              <strong>Quanto mais tempo passa, mais o hábito se instala.</strong> Se o bebé aprendeu a adormecer só de uma
              forma, vai pedir essa forma em cada acordar.
            </p>
            {TESTEMUNHOS[0] && <Testemunhos lista={[TESTEMUNHOS[0]]} />}
            <div className="rounded-2xl border-l-4 border-lilas bg-lilas-claro p-4">
              💡 <strong>A boa notícia:</strong> acordar entre ciclos de sono é normal. O que se pode mudar é{" "}
              <em>como</em> o bebé volta a adormecer — e isso aprende-se, aos poucos.
            </div>
          </div>
          <Botao />
        </Secao>

        {/* BLOCO 6 — Dor & Solução */}
        <Secao titulo="Com o Plano Noites Tranquilas…">
          <div className="space-y-3">
            {[
              ["Chega de passar a noite acordada", "uma rotina que o bebé entende"],
              ["Chega de embalar durante horas", "o bebé aprende a adormecer no berço, aos poucos"],
              ["Chega de conselhos que se contradizem", "um plano claro, um dia de cada vez"],
              ["Chega de o deixar a chorar sozinho", "um método gradual e com carinho"],
              ["Chega de dias sem energia", "mais descanso para a mamã e para a família"],
            ].map(([dor, sol]) => (
              <div key={dor} className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-base text-noite/70 line-through decoration-[#E8804F]">❌ {dor}</p>
                <p className="mt-1 text-lg font-bold">✅ {sol}</p>
              </div>
            ))}
          </div>
        </Secao>

        {/* BLOCO 7 — Como funciona */}
        <Secao titulo="Como funciona (é simples)">
          <ol className="space-y-3">
            {[
              ["Paga " + CONFIG.preco + " " + CONFIG.moeda, "por M-Pesa ou e-Mola, do seu telemóvel."],
              ["Envia o comprovativo", "no WhatsApp, numa mensagem."],
              ["Recebe o guia no WhatsApp", "logo após confirmarmos o pagamento. Pode começar hoje à noite."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lua text-lg font-extrabold">
                  {i + 1}
                </span>
                <span className="text-lg leading-snug">
                  <strong>{t}</strong> {d}
                </span>
              </li>
            ))}
          </ol>
        </Secao>

        {/* BLOCO 8 — Entregáveis + benefícios */}
        <Secao titulo="O que recebe no guia">
          <img
            src={IMAGENS.mockupProduto}
            alt="Guia Noites Tranquilas no telemóvel e no tablet"
            width={1200}
            height={900}
            loading="lazy"
            className="mb-5 aspect-[4/3] w-full rounded-3xl object-cover shadow-md"
          />
          <ul className="space-y-3">
            {[
              ["Plano de 7 Dias", "sabe exatamente o que fazer em cada dia"],
              ["Tabela do sono por idade (0–3 anos)", "acerta as sestas e a hora de deitar"],
              ["Ritual da hora de dormir em 5 passos", "o bebé adormece com mais facilidade"],
              ["Como tirar o colo/mamar para adormecer", "sem o deixar a chorar sozinho"],
              ["Os 7 erros que fazem o bebé acordar mais", "e como evitá-los"],
              ["O que fazer quando ele acorda às 3 da manhã", "passo a passo, sem stress"],
              ["Bónus: Diário do Sono (7 dias)", "para ver o progresso com os seus olhos"],
              ["Bónus: ruído branco e canções de embalar", "como usar para acalmar o bebé"],
            ].map(([e, b]) => (
              <li key={e} className="flex gap-3 text-lg leading-snug">
                <span aria-hidden>✅</span>
                <span>
                  <strong>{e}</strong> → {b}
                </span>
              </li>
            ))}
          </ul>
        </Secao>

        {/* BLOCO 9 — Prova social (escondido se vazio) */}
        {temProvas && (
          <Secao titulo="Mais mamãs que já dormem melhor">
            <Testemunhos lista={provasB9} />
          </Secao>
        )}

        {/* BLOCO 10 — Vantagens */}
        <Secao titulo="Porque é que as mamãs escolhem este guia">
          <div className="grid grid-cols-2 gap-3">
            {[
              ["📱", "Lê no telemóvel, sem imprimir"],
              ["♾️", "É seu para sempre"],
              ["🗣️", "Linguagem simples, de mãe para mãe"],
              ["🇲🇿", "Feito para mamãs moçambicanas"],
              ["👶", "Serve dos 0 aos 3 anos"],
              ["🤍", "Sem deixar o bebé a chorar sozinho"],
              ["📒", "Bónus: Diário do Sono"],
              ["💬", "Suporte por WhatsApp"],
            ].map(([i, t]) => (
              <div key={t} className="rounded-2xl bg-white p-3 text-center shadow-sm">
                <div className="text-2xl" aria-hidden>
                  {i}
                </div>
                <p className="mt-1 text-base font-bold leading-snug">{t}</p>
              </div>
            ))}
          </div>
        </Secao>

        {/* BLOCO 11 — Oferta */}
        <section className="mt-12 rounded-3xl bg-noite p-6 text-center text-white shadow-xl" id="oferta">
          <p className="text-base font-bold uppercase tracking-wider text-lua">Oferta especial</p>
          <h2 className="mt-2 text-2xl font-extrabold">Noites Tranquilas — Plano de 7 Dias</h2>
          <p className="mt-4 text-lg text-white/80">
            De{" "}
            <span className="line-through">
              {CONFIG.precoAntigo} {CONFIG.moeda}
            </span>{" "}
            por apenas
          </p>
          <p className="mt-1 text-5xl font-extrabold text-lua">
            {CONFIG.preco} {CONFIG.moeda}
          </p>
          <p className="mt-2 text-base text-white/85">Pagamento único · Acesso para sempre</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm font-bold">
            {["📲 M-Pesa", "📲 e-Mola", "💬 Entrega pelo WhatsApp"].map((s) => (
              <span key={s} className="rounded-full bg-white/10 px-3 py-1.5">
                {s}
              </span>
            ))}
          </div>
          <Botao />
        </section>

        {/* BLOCO 12 — Garantia + FAQ */}
        <Secao>
          <div className="rounded-3xl border-2 border-dashed border-lilas bg-white p-5 text-center">
            <div className="mx-auto flex h-20 w-20 flex-col items-center justify-center rounded-full bg-lua font-extrabold leading-none">
              <span className="text-2xl">7</span>
              <span className="text-xs">DIAS</span>
            </div>
            <h2 className="mt-3 text-xl font-extrabold">Garantia de 7 dias</h2>
            <p className="mt-2 text-lg leading-relaxed">
              Siga o plano 7 dias. Se achar que não ajudou, envie uma mensagem e devolvemos o dinheiro. Sem perguntas.
            </p>
          </div>
        </Secao>

        <Secao titulo="Perguntas frequentes">
          <FAQ
            itens={[
              ["Como recebo o guia?", "No WhatsApp, logo após confirmarmos o pagamento."],
              ["Serve para a idade do meu bebé?", "Sim. O guia é para bebés dos 0 aos 3 anos, com uma tabela do sono para cada idade."],
              ["Vou ter de o deixar a chorar sozinho?", "Não. O método é gradual e com carinho — fica sempre perto dele."],
              ["Preciso de imprimir?", "Não. Lê tudo no telemóvel."],
              [
                "E se o bebé estiver doente?",
                "Este guia é sobre rotinas de sono. Se o bebé tem febre, dor, ronca muito ou tem alguma dúvida de saúde, procure o pediatra.",
              ],
              ["Em quanto tempo vejo diferença?", "Cada bebé é único. Muitas mamãs notam diferença em poucos dias quando seguem a rotina com constância."],
            ]}
          />
        </Secao>

        <section className="mt-12 text-center">
          <img
            src={IMAGENS.maeDescansada}
            alt="Mãe descansada e feliz de manhã ao lado do bebé"
            width={1080}
            height={1080}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-md"
          />
          <h2 className="mt-5 text-2xl font-extrabold leading-snug">
            Imagine daqui a 7 dias: o bebé a dormir, e a mamã a descansar 💤
          </h2>
          <Botao texto="SIM, QUERO COMEÇAR HOJE →" />
        </section>

        <footer className="mt-12 border-t border-noite/10 pt-6 text-center text-sm leading-relaxed text-noite/70">
          <p>
            Noites Tranquilas é um guia informativo sobre rotinas de sono do bebé e não substitui o acompanhamento médico. Em
            caso de dúvida sobre a saúde do seu bebé, consulte sempre um profissional de saúde.
          </p>
          <p className="mt-3">
            Contacto:{" "}
            <a className="inline-flex min-h-[48px] items-center font-bold text-lilas underline" href={`https://wa.me/${CONFIG.whatsapp}`}>
              WhatsApp
            </a>
          </p>
          <p className="mt-2">© {new Date().getFullYear()} Noites Tranquilas</p>
        </footer>
      </div>

      {/* Barra de compra fixa (aparece após 30% de scroll) */}
      <div
        className={`fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-noite/95 px-4 py-3 backdrop-blur transition-transform duration-300 ${
          mostrarBarra ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!mostrarBarra}
      >
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="text-white">
            <p className="text-sm text-white/70 line-through">
              {CONFIG.precoAntigo} {CONFIG.moeda}
            </p>
            <p className="text-xl font-extrabold text-lua">
              {CONFIG.preco} {CONFIG.moeda}
            </p>
          </div>
          <button
            tabIndex={mostrarBarra ? 0 : -1}
            onClick={() => comprar(perfilNome)}
            className="min-h-[52px] flex-1 rounded-2xl bg-lua px-4 text-base font-extrabold text-noite shadow-md active:scale-[.98]"
          >
            Quero o meu plano →
          </button>
        </div>
      </div>
    </div>
  );
}

function Secao({ titulo, children }: { titulo?: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      {titulo && <h2 className="mb-5 text-center text-2xl font-extrabold leading-snug">{titulo}</h2>}
      {children}
    </section>
  );
}

function Lista({ itens }: { itens: [string, string][] }) {
  return (
    <ul className="space-y-3">
      {itens.map(([e, t]) => (
        <li key={t} className="flex items-start gap-3 rounded-2xl bg-white p-4 text-lg leading-snug shadow-sm">
          <span className="text-2xl" aria-hidden>
            {e}
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function Testemunhos({ lista }: { lista: typeof TESTEMUNHOS }) {
  return (
    <div className="space-y-3">
      {lista.map((t, i) => (
        <figure key={t.nome + i} className="rounded-2xl bg-white p-4 shadow-sm">
          <blockquote className="text-lg leading-relaxed">“{t.texto}”</blockquote>
          <figcaption className="mt-3 flex items-center gap-3 text-base font-bold">
            {t.foto && <img src={t.foto} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-full object-cover" />}
            <span>
              {t.nome} <span className="font-normal text-noite/70">· {t.cidade}</span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function FAQ({ itens }: { itens: [string, string][] }) {
  return (
    <div className="space-y-3">
      {itens.map(([p, r]) => (
        <details key={p} className="group rounded-2xl bg-white shadow-sm">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-lg font-bold">
            {p}
            <span className="text-2xl text-lilas transition group-open:rotate-45" aria-hidden>
              +
            </span>
          </summary>
          <p className="px-4 pb-4 text-lg leading-relaxed text-noite/85">{r}</p>
        </details>
      ))}
    </div>
  );
}
