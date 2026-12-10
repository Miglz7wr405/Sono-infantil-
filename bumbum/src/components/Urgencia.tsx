import { useEffect, useState } from "react";
import { formatar, restante, expirada } from "../lib/oferta";

export default function Urgencia() {
  const [t, setT] = useState(restante());
  useEffect(() => {
    const i = setInterval(() => setT(restante()), 1000);
    return () => clearInterval(i);
  }, []);
  if (expirada()) {
    return <div className="urgencia">⏰ A oferta terminou. Preço normal.</div>;
  }
  return (
    <div className="urgencia">
      🔥 OFERTA ESPECIAL — termina em <span className="t">{formatar(t)}</span>
    </div>
  );
}
