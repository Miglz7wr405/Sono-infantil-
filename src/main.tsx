import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import Quiz from "./pages/Quiz";
import { iniciarPixels } from "./lib/track";
import "./index.css";

// A página de vendas é carregada à parte, para o quiz abrir mais depressa.
const Oferta = lazy(() => import("./pages/Oferta"));

iniciarPixels();

const naOferta = window.location.pathname.replace(/\/+$/, "") === "/oferta";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {naOferta ? (
      <Suspense fallback={<div className="min-h-screen bg-creme" />}>
        <Oferta />
      </Suspense>
    ) : (
      <Quiz />
    )}
  </StrictMode>
);
