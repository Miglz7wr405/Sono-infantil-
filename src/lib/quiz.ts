export type Perfil = "colo" | "mamachupeta" | "rotina";
export type Idade = "0-6" | "6-12" | "1-2" | "2-3";
export type Nivel = "leve" | "moderada" | "alta";

export type Respostas = {
  idade?: Idade;
  acordares?: "1-2" | "3-4" | "5+" | "perdi";
  perfil?: Perfil;
  adormece?: string;
  desejo?: string;
  interesse?: string;
};

const KEY = "nt_respostas";

export function lerRespostas(): Respostas {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function guardarRespostas(r: Respostas) {
  try {
    localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* modo privado: ignora */
  }
}

export const PERFIS: Record<Perfil, { nome: string; texto: string; resumo: string }> = {
  colo: {
    nome: "Perfil Dependente do Colo",
    resumo: "Só adormece ao colo ou na vossa cama — por isso, quando acorda entre ciclos de sono, precisa de si. Isto desaprende-se com a rotina certa.",
    texto:
      "O seu bebé aprendeu que só adormece ao colo ou na vossa cama. Por isso, sempre que acorda entre ciclos de sono (o que é normal!), precisa de si para voltar a dormir. A boa notícia: isto aprende-se e desaprende-se com uma rotina certa.",
  },
  mamachupeta: {
    nome: "Perfil Mamã-Chupeta",
    resumo: "Associa mamar a adormecer e acorda para mamar mesmo sem fome. Dá para separar as duas coisas, com carinho.",
    texto:
      "O seu bebé associa mamar a adormecer e acorda para mamar mesmo sem fome. Dá para separar as duas coisas, com carinho, sem o deixar a chorar sozinho.",
  },
  rotina: {
    nome: "Perfil Rotina Desregulada",
    resumo: "O corpo dele não sabe quando é hora de dormir. Uma rotina simples e sempre igual acerta o relógio interno.",
    texto:
      "O corpo do seu bebé não sabe quando é hora de dormir, porque cada dia é diferente. Uma rotina simples e sempre igual ajuda a acertar o relógio interno.",
  },
};

export const IDADES: Record<Idade, { faixa: string; inicio: string }> = {
  "0-6": {
    faixa: "0 a 6 meses",
    inicio:
      "um ritual curto e sempre igual antes de dormir — respeitando as mamadas da noite, que nesta idade ainda são normais e necessárias.",
  },
  "6-12": {
    faixa: "6 a 12 meses",
    inicio: "fixar a hora de deitar e acertar as 2 a 3 sestas do dia, segundo a tabela do sono.",
  },
  "1-2": {
    faixa: "1 a 2 anos",
    inicio: "fixar a hora de deitar e ajustar para 1 a 2 sestas por dia, com um ritual que ele reconhece.",
  },
  "2-3": {
    faixa: "2 a 3 anos",
    inicio: "um ritual sempre igual e limites carinhosos na hora de deitar — com 1 sesta (ou nenhuma).",
  },
};

export function nivelDe(acordares?: Respostas["acordares"]): Nivel {
  if (acordares === "1-2") return "leve";
  if (acordares === "3-4") return "moderada";
  return "alta";
}

export function isPerfil(v: unknown): v is Perfil {
  return v === "colo" || v === "mamachupeta" || v === "rotina";
}
export function isIdade(v: unknown): v is Idade {
  return v === "0-6" || v === "6-12" || v === "1-2" || v === "2-3";
}
