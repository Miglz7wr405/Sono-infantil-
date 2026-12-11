import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import Quiz from "./pages/Quiz";
import { iniciarPixels } from "./lib/track";
import "./index.css";

// A página de vendas é carregada à parte, para o quiz abrir mais depressa.
const Oferta = lazy(() => import("./pages/Oferta"));

iniciarPixels();

const caminho = window.location.pathname.replace(/\/+$/, "");
const naOferta = caminho === "/oferta";
// A antiga página /pagamento foi retirada: quem lá chegar vai direto ao checkout.
if (caminho === "/pagamento") window.location.replace("https://checkout.escalepay.com/1317348");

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
