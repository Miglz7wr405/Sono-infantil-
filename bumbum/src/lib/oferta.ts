import { CONFIG } from "../config";

const CHAVE = "bb_oferta_inicio";
const MIN = 60 * 1000;

function lerInicio(): number {
  const agora = Date.now();
  try {
    const v = Number(localStorage.getItem(CHAVE));
    if (Number.isFinite(v) && v > 0 && v <= agora) return v;
    localStorage.setItem(CHAVE, String(agora));
  } catch { /* modo privado */ }
  return agora;
}

export function restante(): number {
  const inicio = lerInicio();
  const total = CONFIG.minutosOferta * MIN;
  if (total <= 0) return 0;
  // Ciclo que recomeça: quando chega a zero volta ao total, nunca termina.
  const passou = (Date.now() - inicio) % total;
  return total - passou;
}

export function formatar(ms: number): string {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const seg = s % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  const hms = `${p(h)}:${p(m)}:${p(seg)}`;
  if (d > 0) return `${d}d ${hms}`;
  return h > 0 ? hms : `${p(m)}:${p(seg)}`;
}

export function expirada(): boolean {
  return false; // a oferta nunca termina (o contador recomeça sozinho)
}

export function precoAtual(): number {
  return CONFIG.preco;
}

// quiz
const QKEY = "bb_quiz";
export type Respostas = { q1?: string; q2?: string; q3?: string; q4?: string; q5?: string };
export function salvarRespostas(r: Respostas) {
  try { localStorage.setItem(QKEY, JSON.stringify(r)); } catch {}
}
export function lerRespostas(): Respostas {
  try { return JSON.parse(localStorage.getItem(QKEY) || "{}"); } catch { return {}; }
}
