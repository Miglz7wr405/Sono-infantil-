import { CONFIG } from "../config";
import { evento } from "./track";
import { precoAtual } from "./oferta";

export function linkWhatsApp(perfilNome?: string) {
  const texto = `Olá! Quero o plano Noites Tranquilas (${precoAtual()} ${CONFIG.moeda}). Perfil do meu bebé: ${
    perfilNome || "—"
  }. Como pago por M-Pesa/e-Mola?`;
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
}

/** Dispara InitiateCheckout e abre o WhatsApp. */
export function comprar(perfilNome?: string) {
  evento("InitiateCheckout");
  window.location.href = linkWhatsApp(perfilNome);
}
