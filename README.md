# Noites Tranquilas — Funil "Sono do Bebé" (Moçambique)

Quiz de 4 etapas (`/`) → resultado personalizado → página de vendas de 12 blocos com VSL (`/oferta`) → compra pelo WhatsApp (M-Pesa / e-Mola).

Feito com Vite + React + TypeScript + Tailwind. Não precisa de backend.

## Onde mudar as coisas

Quase tudo está num só ficheiro: **`src/config.ts`**.

| O quê | Onde |
|---|---|
| Número de WhatsApp | `src/config.ts` → `whatsapp` (258 + número, sem `+`) |
| Preço / preço riscado | `src/config.ts` → `preco`, `precoAntigo`, `moeda` |
| Oferta de boas-vindas (dias por cliente, com contagem) | `src/config.ts` → `diasOferta` (lógica em `src/lib/oferta.ts`) |
| Vídeo (VSL) | `src/config.ts` → `vsl: { tipo, src }` (YouTube, Vimeo ou MP4; vazio = "Vídeo em breve") |
| Atraso do botão debaixo do vídeo | `src/config.ts` → `mostrarBotaoAposSegundos` |
| Pixels Facebook / TikTok | `src/config.ts` → `pixelFacebook`, `pixelTikTok` |
| Testemunhos reais | `src/config.ts` → `TESTEMUNHOS` (vazio = secções escondidas) |
| Imagens | `public/imagens/*.jpg` (substitua o ficheiro com o mesmo nome) ou os caminhos em `IMAGENS` em `src/config.ts` |
| Mensagem do WhatsApp | `src/lib/whatsapp.ts` |
| Textos dos perfis e da idade | `src/lib/quiz.ts` |
| Textos do quiz | `src/pages/Quiz.tsx` |
| Textos da página de vendas | `src/pages/Oferta.tsx` (cada bloco está marcado com `BLOCO 1`…`BLOCO 12`) |

## Eventos do pixel

- `ViewContent`: ao abrir o quiz e ao abrir a página de vendas
- `Lead`: ao terminar o quiz (antes do resultado)
- `InitiateCheckout`: ao clicar em qualquer botão de compra (antes de abrir o WhatsApp)

## Imagens

As imagens foram geradas por IA com o Lovable (bebés sempre de barriga para cima, berço sem almofadas nem peluches).

## Correr localmente

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera a pasta dist/
```

## Publicar

- **Vercel:** importar o repositório (o `vercel.json` já trata da rota `/oferta`).
- **Netlify:** build `npm run build`, pasta `dist` (o `public/_redirects` já trata da rota `/oferta`).
