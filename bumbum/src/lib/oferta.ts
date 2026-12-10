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
  return Math.max(0, inicio + total - Date.now());
}

export function formatar(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const seg = s % 60;
  return `${String(m).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

export function expirada(): boolean {
  return CONFIG.minutosOferta > 0 && restante() <= 0;
}

export function precoAtual(): number {
  return expirada() ? CONFIG.precoAntigo : CONFIG.preco;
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
