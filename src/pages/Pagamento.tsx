import { useEffect, useState, type ReactNode } from "react";
import { CONFIG, IMAGENS } from "../config";
import { Estrelas, Logo } from "../components/Decor";
import { evento } from "../lib/track";
import { fimOferta } from "../lib/oferta";

const FIM = fimOferta();
const ATIVA = Date.now() < FIM;
const PRECO = `${ATIVA ? CONFIG.preco : CONFIG.precoAntigo} ${CONFIG.moeda}`;

// Página antes do PaySuite: mostra o produto e deixa escolher E-Mola ou M-Pesa.
// O pagamento (número e PIN) acontece na página do PaySuite e no telemóvel da cliente.


function irPara(url: string) {
  evento("InitiateCheckout");
  window.setTimeout(() => (window.location.href = url), 250);
}

// Logótipos oficiais (public/imagens/emola.png e mpesa.png).
function Icone({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={56}
      height={56}
      className="h-14 w-14 shrink-0 rounded-xl bg-white object-contain ring-1 ring-black/10"
    />
  );
}

function Metodo({ nome, url, icone, atraso = "0s" }: { nome: string; url: string; icone: ReactNode; atraso?: string }) {
  const d = { animationDelay: atraso };
  return (
    <button onClick={() => irPara(url)} className="relative block w-full text-left">
      <span style={d} className="cta-clique block">
      <span className="cta-bf block rounded-[22px] p-[3px]">
        <span className="cta-brilho flex min-h-[84px] items-center gap-4 rounded-[19px] bg-white px-4 text-noite">
          {icone}
          <span className="flex-1">
            <span className="block text-[1.35rem] font-black leading-tight">{nome}</span>
            <span className="block text-[13px] font-extrabold text-[#D92D20]">Pagar {PRECO} agora</span>
          </span>
          <svg viewBox="0 0 24 24" className="cta-seta h-7 w-7 shrink-0 fill-none stroke-noite stroke-[3]" aria-hidden>
            <path d="M5 12h13M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={d} className="cta-onda pointer-events-none absolute bottom-3 right-12 h-12 w-12 rounded-full bg-[#F2B33D]" />
        </span>
      </span>
      </span>
      <span style={d} className="cta-dedo pointer-events-none absolute -bottom-4 right-8 z-10 origin-top text-[2.4rem] leading-none drop-shadow-[0_4px_6px_rgba(0,0,0,.5)]">
        👆
      </span>
    </button>
  );
}

/** Contagem REAL até ao fim da oferta desta cliente (a mesma da página de vendas). */
function Urgencia() {
  const [ms, setMs] = useState(() => Math.max(0, FIM - Date.now()));
  useEffect(() => {
    const id = window.setInterval(() => setMs(Math.max(0, FIM - Date.now())), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (!ATIVA || ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  const dois = (n: number) => String(n).padStart(2, "0");
  const dias = Math.floor(s / 86400);
  return (
    <div className="mt-5 rounded-2xl bg-[#D92D20]/15 px-4 py-3 text-center ring-1 ring-[#FF5A6E]/50">
      <p className="text-[12px] font-black uppercase tracking-[.14em] text-[#FF7A88]">
        ⏰ O preço de {PRECO} acaba em
      </p>
      <p className="mt-1 text-[1.5rem] font-black tabular-nums text-white">
        {dias}d {dois(Math.floor((s % 86400) / 3600))}:{dois(Math.floor((s % 3600) / 60))}:{dois(s % 60)}
      </p>
      <p className="text-[12px] font-bold text-white/60">
        Depois volta a {CONFIG.precoAntigo} {CONFIG.moeda}
      </p>
    </div>
  );
}

export default function Pagamento() {
  useEffect(() => {
    document.title = "Pagamento — Noites Tranquilas";
  }, []);

  return (
    <div className="ceu-noite relative min-h-screen overflow-hidden px-4 pb-10 pt-6 text-white">
      <Estrelas />
      <div className="relative mx-auto max-w-md">
        <div className="flex justify-center">
          <Logo claro />
        </div>

        {/* foto do produto com moldura dourada */}
        <div className="mt-5 rounded-[26px] bg-gradient-to-br from-[#FFE08A] via-[#F2B33D] to-[#C98F1F] p-[2px] shadow-[0_24px_50px_-14px_rgba(0,0,0,.7)]">
          <img
            src={IMAGENS.mockupProduto}
            alt="Noites Tranquilas — Plano de 7 Dias"
            width={1200}
            height={900}
            className="aspect-[16/9] w-full rounded-[24px] object-cover"
          />
        </div>

        <Urgencia />

        <h1 className="mt-6 text-center text-[1.6rem] font-black">Escolha como pagar</h1>
        <p className="mt-1 text-center text-[15px] font-bold text-white/60">Pagar com:</p>

        <div className="mt-4 space-y-6">
          <Metodo nome="e-Mola" url={CONFIG.pagamento.emola} icone={<Icone src="/imagens/emola.png" alt="e-Mola" />} />
          <Metodo nome="M-Pesa" url={CONFIG.pagamento.mpesa} icone={<Icone src="/imagens/mpesa.png" alt="M-Pesa" />} atraso=".9s" />
        </div>

        <p className="mt-8 text-center text-[14px] font-bold text-white/70">
          ✅ Recebe o plano logo após o pagamento
        </p>
      </div>
    </div>
  );
}
