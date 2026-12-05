import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import Quiz from "./pages/Quiz";
import { iniciarPixels } from "./lib/track";
import "./index.css";

// A página de vendas é carregada à parte, para o quiz abrir mais depressa.
const Oferta = lazy(() => import("./pages/Oferta"));
const Pagamento = lazy(() => import("./pages/Pagamento"));

iniciarPixels();

const caminho = window.location.pathname.replace(/\/+$/, "");
const naOferta = caminho === "/oferta";
const noPagamento = caminho === "/pagamento";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {noPagamento ? (
      <Suspense fallback={<div className="min-h-screen bg-noite" />}>
        <Pagamento />
      </Suspense>
    ) : naOferta ? (
      <Suspense fallback={<div className="min-h-screen bg-creme" />}>
        <Oferta />
      </Suspense>
    ) : (
      <Quiz />
    )}
  </StrictMode>
);
