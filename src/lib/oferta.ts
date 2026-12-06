import { CONFIG } from "../config";

// Oferta de boas-vindas por cliente: cada pessoa tem CONFIG.diasOferta dias com o preço
// promocional, contados a partir da PRIMEIRA vez que abre o site neste telemóvel.
// A contagem nunca recomeça: quando acaba, passa a mostrar (e a pedir no WhatsApp) o preço normal.

const CHAVE = "nt_oferta_inicio";
const CHAVE_PAG = "nt_pagamento_inicio";
const DIA = 24 * 60 * 60 * 1000;
const MIN = 60 * 1000;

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

/** Marca a 1.ª abertura da página de pagamento (só a primeira; nunca recomeça). */
export function iniciarPrazoPagamento(): void {
  try {
    if (!Number(localStorage.getItem(CHAVE_PAG))) localStorage.setItem(CHAVE_PAG, String(Date.now()));
  } catch {
    /* modo privado: sem prazo guardado */
  }
}

function fimPrazoPagamento(): number {
  if (!CONFIG.minutosPagamento || CONFIG.minutosPagamento <= 0) return Infinity;
  try {
    const v = Number(localStorage.getItem(CHAVE_PAG));
    if (Number.isFinite(v) && v > 0) return v + CONFIG.minutosPagamento * MIN;
  } catch {
    /* ignora */
  }
  return Infinity;
}

/** Momento (ms) em que a oferta desta cliente acaba: o que vier primeiro entre os
 *  dias da oferta e os minutos da página de pagamento. 0 = sem oferta. */
export function fimOferta(): number {
  if (!CONFIG.diasOferta || CONFIG.diasOferta <= 0) return 0;
  return Math.min(lerInicio() + CONFIG.diasOferta * DIA, fimPrazoPagamento());
}

export function ofertaAtiva(): boolean {
  return Date.now() < fimOferta();
}

/** Preço que a cliente paga agora (promocional dentro do prazo, normal depois). */
export function precoAtual(): number {
  return ofertaAtiva() ? CONFIG.preco : CONFIG.precoAntigo;
}
