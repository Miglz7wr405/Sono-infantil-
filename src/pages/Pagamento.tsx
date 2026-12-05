import { useEffect } from "react";
import { CONFIG, IMAGENS } from "../config";
import { Estrelas, Logo } from "../components/Decor";
import { evento } from "../lib/track";
import { ofertaAtiva } from "../lib/oferta";

// Página antes do PaySuite: mostra o produto e deixa escolher E-Mola ou M-Pesa.
// O pagamento (número e PIN) acontece na página do PaySuite e no telemóvel da cliente.

const ATIVA = ofertaAtiva();
const PRECO = ATIVA ? CONFIG.preco : CONFIG.precoAntigo;

function irPara(url: string) {
  evento("InitiateCheckout");
  window.setTimeout(() => (window.location.href = url), 250);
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

        {/* cartão do produto com moldura dourada */}
        <div className="mt-5 rounded-[26px] bg-gradient-to-br from-[#FFE08A] via-[#F2B33D] to-[#C98F1F] p-[2px] shadow-[0_24px_50px_-14px_rgba(0,0,0,.7)]">
          <div className="overflow-hidden rounded-[24px] bg-creme text-noite">
            <img
              src={IMAGENS.mockupProduto}
              alt="Noites Tranquilas — Plano de 7 Dias no telemóvel e no tablet"
              width={1200}
              height={900}
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="px-5 pb-6 pt-4">
              <h1 className="text-[1.45rem] font-black leading-tight">Bebé a Dormir a Noite Toda em 7 Dias</h1>

              <div className="mt-4 flex items-end justify-between rounded-2xl bg-noite px-4 py-3 text-white">
                <div className="leading-tight">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-white/60">Total</p>
                  {ATIVA && <p className="text-sm font-bold text-white/50 line-through decoration-[#E0263C] decoration-2">{CONFIG.precoAntigo} {CONFIG.moeda}</p>}
                </div>
                <p className="bg-gradient-to-b from-[#FFE9A8] to-[#F2B33D] bg-clip-text text-[2.2rem] font-black leading-none text-transparent">
                  {PRECO} {CONFIG.moeda}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* escolha do método */}
        <h2 className="mt-6 text-center text-lg font-black">Pagar com:</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            onClick={() => irPara(CONFIG.pagamento.emola)}
            className="cta-batida flex min-h-[72px] flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#FF9A3D] to-[#E86A12] px-3 text-white shadow-[0_10px_24px_-8px_rgba(232,106,18,.8)] ring-2 ring-white/20 active:scale-[.97]"
          >
            <span className="text-[1.35rem] font-black tracking-wide">e-Mola</span>
                      </button>
          <button
            onClick={() => irPara(CONFIG.pagamento.mpesa)}
            className="cta-batida flex min-h-[72px] flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#F0453A] to-[#C21D14] px-3 text-white shadow-[0_10px_24px_-8px_rgba(194,29,20,.8)] ring-2 ring-white/20 active:scale-[.97]"
            style={{ animationDelay: ".65s" }}
          >
            <span className="text-[1.35rem] font-black tracking-wide">M-Pesa</span>
                      </button>
        </div>


      </div>
    </div>
  );
}
