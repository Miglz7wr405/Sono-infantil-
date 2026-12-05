import { useEffect, type ReactNode } from "react";
import { CONFIG, IMAGENS } from "../config";
import { Estrelas, Logo } from "../components/Decor";
import { evento } from "../lib/track";

// Página antes do PaySuite: mostra o produto e deixa escolher E-Mola ou M-Pesa.
// O pagamento (número e PIN) acontece na página do PaySuite e no telemóvel da cliente.


function irPara(url: string) {
  evento("InitiateCheckout");
  window.setTimeout(() => (window.location.href = url), 250);
}

// Ícones simples nas cores de cada carteira. Para usar os logótipos oficiais,
// ponha as imagens em public/imagens/emola.png e public/imagens/mpesa.png e troque aqui por <img>.
function IconeEmola() {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#FF9A3D] to-[#E86A12] text-[1.6rem] font-black italic leading-none text-white shadow-inner">
      e
    </span>
  );
}
function IconeMpesa() {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#F0453A] to-[#C21D14] text-[1.6rem] font-black leading-none text-white shadow-inner">
      M
    </span>
  );
}

function Metodo({ nome, url, icone, atraso }: { nome: string; url: string; icone: ReactNode; atraso?: string }) {
  return (
    <button
      onClick={() => irPara(url)}
      style={atraso ? { animationDelay: atraso } : undefined}
      className="cta-batida flex min-h-[76px] w-full items-center gap-4 rounded-2xl bg-white px-4 text-left text-noite shadow-[0_12px_28px_-10px_rgba(0,0,0,.7)] ring-2 ring-lua/70 active:scale-[.98]"
    >
      {icone}
      <span className="flex-1 text-[1.3rem] font-black">{nome}</span>
      <svg viewBox="0 0 24 24" className="cta-seta h-6 w-6 shrink-0 fill-none stroke-noite stroke-[3]" aria-hidden>
        <path d="M5 12h13M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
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

        <h1 className="mt-7 text-center text-[1.6rem] font-black">Escolha como pagar</h1>
        <p className="mt-1 text-center text-[15px] font-bold text-white/60">Pagar com:</p>

        <div className="mt-4 space-y-3">
          <Metodo nome="e-Mola" url={CONFIG.pagamento.emola} icone={<IconeEmola />} />
          <Metodo nome="M-Pesa" url={CONFIG.pagamento.mpesa} icone={<IconeMpesa />} atraso=".65s" />
        </div>
      </div>
    </div>
  );
}
