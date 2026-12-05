import { CONFIG } from "../config";

// Oferta de boas-vindas por cliente: cada pessoa tem CONFIG.diasOferta dias com o preço
// promocional, contados a partir da PRIMEIRA vez que abre o site neste telemóvel.
// A contagem nunca recomeça: quando acaba, passa a mostrar (e a pedir no WhatsApp) o preço normal.

const CHAVE = "nt_oferta_inicio";
const DIA = 24 * 60 * 60 * 1000;

function lerInicio(): number {
  const agora = Date.now();
  try {
    const v = Number(localStorage.getItem(CHAVE));
    if (Number.isFinite(v) && v > 0 && v <= agora) return v;
    localStorage.setItem(CHAVE, String(agora));
  } catch {
    /* modo privado: conta a partir de agora */
  }
  return agora;
}

/** Momento (ms) em que a oferta desta cliente acaba. 0 = sem oferta. */
export function fimOferta(): number {
  if (!CONFIG.diasOferta || CONFIG.diasOferta <= 0) return 0;
  return lerInicio() + CONFIG.diasOferta * DIA;
}

export function ofertaAtiva(): boolean {
  return Date.now() < fimOferta();
}

/** Preço que a cliente paga agora (promocional dentro do prazo, normal depois). */
export function precoAtual(): number {
  return ofertaAtiva() ? CONFIG.preco : CONFIG.precoAntigo;
}
