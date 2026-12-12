import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CONFIG, avisoEtico } from "../config";
import { expirada, formatar, lerRespostas, precoAtual, restante } from "../lib/oferta";
import Urgencia from "../components/Urgencia";

function titulo(q1?: string) {
  switch (q1) {
    case "caido":    return "Bumbum caído — em 21 dias fica empinado.";
    case "quadrado": return "Bumbum quadrado — em 21 dias fica redondo.";
    case "flacido":  return "Bumbum flácido — em 21 dias fica firme.";
    case "mais":     return "Já tens algum — em 21 dias fica maior.";
    default:         return "Bumbum empinado em 21 dias — em casa.";
  }
}

export default function Oferta() {
  const r = lerRespostas();
  const [preco] = useState(precoAtual());
  const [t, setT] = useState(restante());
  const [som, setSom] = useState(false);
  const vref = useRef<HTMLVideoElement>(null);

  function ligarSom() {
    const v = vref.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    v.loop = false;
    v.currentTime = 0;
    void v.play();
    setSom(true);
  }

  useEffect(() => {
    const i = setInterval(() => { setT(restante()); }, 1000);
    return () => clearInterval(i);
  }, []);

  // Botão fixo do fundo só aparece quando nem o vídeo nem outro botão de compra estão no ecrã
  const [ctaVisivel, setCtaVisivel] = useState(true);
  useEffect(() => {
    const alvos = Array.from(document.querySelectorAll(".pageCta, .vslFull"));
    const vis = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)));
      setCtaVisivel(vis.size > 0);
    });
    alvos.forEach((a) => io.observe(a));
    return () => io.disconnect();
  }, []);

  const exp = expirada();

  return (
    <>
      <Urgencia />

      <div className="wrapN">

        {/* ===== Logo / marca ===== */}
        <header className="brandN">
          <span className="brand-mark">BE</span>
          <span className="brand-name">Bumbum Empinado · 21 Dias</span>
        </header>

        {/* ===== HERO ===== */}
        <section className="heroN">
          <div className="hero-pre">MÉTODO ACS · ATIVAR · CONSTRUIR · ESCULPIR</div>
          <h1 className="hero-ttl">{titulo(r.q1)}</h1>
          <p className="hero-dek">
            O método em casa, <b>20 minutos por dia</b>, sem agachamento pesado,
            sem academia, sem aparelhos — por <b>{preco} {CONFIG.moeda}</b>.
          </p>

          {/* VSL (quando houver) — senão, imagem forte do método */}
          {CONFIG.vslUrl ? (
            <div className="vslFull">
              <video
                ref={vref}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                controls={som}
                poster="/video/vsl-falando-poster.jpg"
                src={CONFIG.vslUrl}
              />
              {!som && (
                <button className="vslTap" onClick={ligarSom} aria-label="Tocar o vídeo com som">
                  <span className="ring">▶</span>
                  <b>TOCA PARA OUVIR</b>
                  <small>VÍDEO CURTO · SOM DESLIGADO</small>
                </button>
              )}
            </div>
          ) : (
            <figure className="heroImgN">
              <img src="/img/hero-ponte.webp" alt="Mulher a fazer o exercício de ponte de glúteo em casa" />
              <figcaption>
                <b>20 minutos por dia</b>
                <span>Em casa · no chão · sem aparelhos</span>
              </figcaption>
            </figure>
          )}

          <Link to="/pagamento" className="ctaN primary pageCta">
            <span>QUERO O MEU PLANO</span>
            <small>{preco} {CONFIG.moeda} · pagamento único</small>
          </Link>

          <div className="trust-row">
            <div><b>+3.000</b><span>mulheres</span></div>
            <div><b>21</b><span>dias</span></div>
            <div><b>7d</b><span>garantia</span></div>
          </div>
        </section>

        {/* ===== Dor ===== */}
        <section className="secN">
          <p className="eyebrow">Isto já te aconteceu?</p>
          <h2 className="h2N">Agachas há meses — e só a coxa cresce.</h2>

          <div className="painCards">
            <div className="pCard"><span className="x">✗</span><p>Sentes vergonha de usar calça justa.</p></div>
            <div className="pCard"><span className="x">✗</span><p>Vês o bumbum das outras no Instagram e queres sumir.</p></div>
            <div className="pCard"><span className="x">✗</span><p>A lombar dói antes do glúteo sentir qualquer coisa.</p></div>
            <div className="pCard"><span className="x">✗</span><p>Não tens tempo nem dinheiro para academia.</p></div>
          </div>
        </section>

        {/* ===== Desejo ===== */}
        <section className="secN desejoN">
          <p className="eyebrow gold">Em 21 dias</p>
          <h2 className="h2N">O espelho mostra uma curva que não havia.</h2>
          <div className="wishCards">
            <div className="wCard"><span className="v">✓</span><p>A calça que estava no armário volta a vestir.</p></div>
            <div className="wCard"><span className="v">✓</span><p>A foto já mostra uma forma redonda e alta.</p></div>
            <div className="wCard"><span className="v">✓</span><p>O corpo responde — vês antes de qualquer pessoa notar.</p></div>
            <div className="wCard"><span className="v">✓</span><p>Mais confiança, menos a puxar a camisa para baixo.</p></div>
          </div>
        </section>

        {/* ===== Método ===== */}
        <section className="secN">
          <p className="eyebrow">O método</p>
          <h2 className="h2N">3 semanas. 1 plano simples.</h2>
          <div className="stepsN">
            <div className="stepN">
              <div className="num">01</div>
              <div className="w">Semana 1</div>
              <div className="t">ATIVAR</div>
              <p>Acordar o glúteo adormecido com 5 exercícios leves.</p>
            </div>
            <div className="stepN mid">
              <div className="num">02</div>
              <div className="w">Semana 2</div>
              <div className="t">CONSTRUIR</div>
              <p>Volume e firmeza com carga progressiva.</p>
            </div>
            <div className="stepN">
              <div className="num">03</div>
              <div className="w">Semana 3</div>
              <div className="t">ESCULPIR</div>
              <p>Forma redonda, lateral definida, bumbum alto.</p>
            </div>
          </div>
        </section>

        {/* ===== Exercícios ===== */}
        <section className="secN">
          <p className="eyebrow">Os exercícios</p>
          <h2 className="h2N">5 movimentos. Todos no chão de casa.</h2>
          <div className="exoN">
            <figure><img src="/img/exercicio-ponte.webp" alt="Ponte de glúteo" loading="lazy" /><figcaption>Ponte de glúteo</figcaption></figure>
            <figure><img src="/img/exercicio-coice.webp" alt="Coice de burro" loading="lazy" /><figcaption>Coice de burro</figcaption></figure>
            <figure><img src="/img/exercicio-abducao.webp" alt="Abdução deitada" loading="lazy" /><figcaption>Abdução deitada</figcaption></figure>
            <figure><img src="/img/exercicio-sumo.webp" alt="Agachamento sumô" loading="lazy" /><figcaption>Agachamento sumô</figcaption></figure>
            <figure><img src="/img/exercicio-afundo.webp" alt="Afundo" loading="lazy" /><figcaption>Afundo</figcaption></figure>
            <figure className="exoMais"><div><b>+16</b><span>variações no e-book</span></div></figure>
          </div>
        </section>

        {/* ===== O que recebe ===== */}
        <section className="secN">
          <p className="eyebrow">O que entra no pacote</p>
          <h2 className="h2N">Tudo dentro do telemóvel.</h2>
          <figure className="mockN">
            <img src="/img/mockup-produto.webp" alt="E-book Bumbum Empinado em 21 Dias no telemóvel e no tablet" loading="lazy" />
          </figure>
          <ul className="packN">
            <li><b>E-book completo (89 páginas)</b><span>Guia dia a dia + anatomia + alimentação</span></li>
            <li><b>Plano de 21 dias passo a passo</b><span>Rotina diária de 20 min, exercício por exercício</span></li>
            <li><b>Versão casa + versão academia</b><span>Para quem treina em qualquer sítio</span></li>
            <li><b>Guia de alimentação moçambicana</b><span>Tabela de proteína + 10 receitas</span></li>
            <li><b>Checklist de 21 dias</b><span>Para imprimir e colar no frigorífico</span></li>
            <li><b>BÓNUS · Rotina de 10 min</b><span>Para dias corridos, sem perder resultado</span></li>
            <li><b>BÓNUS · Checklist de postura</b><span>Zero dor na lombar</span></li>
          </ul>
        </section>

        {/* ===== Caixa de preço — "ilha" ===== */}
        <section className="priceIslandN">
          <div className="pIn">
            <div className="pIn-tag">OFERTA DE LANÇAMENTO</div>
            {CONFIG.mostrarPrecoAntigo && (
              <div className="pIn-de">De <s>{CONFIG.precoAntigo} {CONFIG.moeda}</s> por apenas</div>
            )}
            <div className="pIn-val">
              <span className="num">{preco}</span>
              <span className="cur">{CONFIG.moeda}</span>
            </div>
            <div className="pIn-dia">Pagamento único · acesso para sempre</div>
            {!exp ? (
              <div className="pIn-cron">
                <span className="dot"></span>
                Oferta termina em <b>{formatar(t)}</b>
              </div>
            ) : (
              <div className="pIn-cron off">Oferta terminada — preço mantém-se por tempo limitado</div>
            )}
            <Link to="/pagamento" className="ctaN primary big pageCta">
              <span>COMPRAR AGORA</span>
              <small>e-Mola / M-Pesa</small>
            </Link>
            <div className="pIn-meios">
              <span>e-Mola</span><em>·</em><span>M-Pesa</span><em>·</em><span>WhatsApp</span>
            </div>
          </div>
        </section>

        {/* ===== Garantia ===== */}
        <section className="guaranteeN">
          <div className="seal">
            <div className="s1">7</div>
            <div className="s2">DIAS</div>
          </div>
          <div>
            <h3 className="gttl">Garantia incondicional.</h3>
            <p>Se não gostar nos primeiros 7 dias, mande uma mensagem no WhatsApp e devolvemos o dinheiro. Sem perguntas, sem formulários.</p>
          </div>
        </section>

        {/* ===== Mini FAQ ===== */}
        <section className="secN">
          <p className="eyebrow">Perguntas rápidas</p>
          <div className="qaN">
            <div><b>Preciso de aparelhos?</b><p>Não. Zero. Tapete e espaço para se deitar.</p></div>
            <div><b>Como recebo?</b><p>No WhatsApp, imediatamente após o pagamento.</p></div>
            <div><b>Funciona para quem é magra?</b><p>Sim. O método é para construir volume e forma — não para emagrecer.</p></div>
            <div><b>Funciona para +40 anos?</b><p>Sim. Pode treinar com um dia extra de descanso.</p></div>
          </div>
        </section>

        {/* ===== CTA Final ===== */}
        <section className="finalCtaN">
          <h3>Começa hoje. Em 21 dias vês a diferença no espelho.</h3>
          <Link to="/pagamento" className="ctaN primary big pageCta">
            <span>SIM, QUERO O MEU PLANO</span>
            <small>{preco} {CONFIG.moeda} · Garantia de 7 dias</small>
          </Link>
          <p className="pequenoN">🔒 Pagamento seguro · Entrega imediata no WhatsApp</p>
        </section>

        <p className="footerN">{avisoEtico}</p>
      </div>

      {/* Sticky CTA no fundo */}
      <div className={"stickyN" + (ctaVisivel ? " escondido" : "")}>
        <Link to="/pagamento" className="ctaN primary">
          <span>COMPRAR — {preco} {CONFIG.moeda}</span>
        </Link>
      </div>
    </>
  );
}
