# 🌙 Bot Noites Tranquilas — WhatsApp (privado)

Atende sozinho as clientes no privado: prende a atenção, mostra o plano, envia o vídeo, quebra objeções, envia os dados de pagamento, recebe o comprovativo, avisa-te e entrega o ebook. Recupera quem fica calada. Liga-se por **código de pareamento**, como o BotCleiton.

## 1. Ligar
```bash
npm install
npm start
```
Aparecem 2 ecrãs:
1. **Chave da IA** — escolhe 1 (Gemini), 2 (DeepSeek) ou 3 (Groq) e cola a chave. O bot testa-a e guarda-a (não volta a pedir). Enter = sem IA.
2. **Número do bot** — escreve o número (ex.: `258841234567`) → aparece o **código** → no telemóvel: *Dispositivos ligados › Ligar com número de telefone* → escreve o código. Pronto.

Para trocar a chave depois: `npm run configurar`.

> ⚠️ A pasta `auth/` é o login do WhatsApp. Nunca a partilhes.

## 2. Preencher `config.js`
- `dono` — o teu número pessoal (recebe comprovativos e dá comandos)
- `pagamento` — número **M-Pesa** e **e-Mola** + **nome do titular**
  (ou, mais fácil, pelo próprio WhatsApp: `.mpesa 841234567 Nome do Titular` e `.emola 861234567 Nome do Titular`; vê como fica com `.pagamento`)
- `provaSocial` — só se for verdade (ex.: "Já ajudámos 300 mamãs em Moçambique e no Brasil")

## 3. Qual IA usar?
| Provedor | Qualidade em português | Custo | Onde tirar a chave |
|---|---|---|---|
| **Gemini 2.5 Flash** ⭐ recomendado | Excelente, natural | Grátis para começar | aistudio.google.com/apikey |
| DeepSeek | Muito boa | Muito barato (pago) | platform.deepseek.com/api_keys |
| Groq | Boa | Grátis com limites | console.groq.com/keys |

A chave é pedida no ecrã do `npm start` e fica em `database/ia.json` (não vai para o GitHub). Também aceita a variável `IA_API_KEY` no servidor.
Sem chave o bot funciona na mesma, só com as respostas prontas e as ensinadas.

## 4. Como vende (AIDA, mensagens curtas)
1. **Atenção:** "Olá! O seu bebé acorda quantas vezes por noite? 1️⃣ 2️⃣ 3️⃣"
2. **Interesse:** "5 ou mais… a culpa não é sua — ele só ainda não sabe voltar a dormir sozinho."
3. **Desejo:** o que vem no guia + vídeo de 50 s + preço ~900~ ➜ 219 MT
4. **Ação:** "Responda *QUERO*" → dados M-Pesa/e-Mola → a cliente envia o **comprovativo** → o bot **entrega o ebook sozinho, na hora**

### Entrega automática (`entregaAutomatica: true`)
Quando a cliente envia o comprovativo (mensagem de confirmação colada, foto ou PDF), o bot confere antes de entregar:
- o **valor** é pelo menos o preço;
- o pagamento foi para o **teu número ou nome** de M-Pesa/e-Mola;
- o **mesmo comprovativo** não foi usado antes;
- com o **Gemini** ligado, lê a foto do comprovativo (sem Gemini, a foto é aceite e recebes um aviso para conferires).

Se tudo bater certo → envia o ebook e manda-te "💰 VENDA!" com o comprovativo.
Se algo não bater → diz à cliente "estamos a confirmar" e manda-te o motivo + o comando `.entregar 2588…`.

Objeções com resposta própria: *caro / faz por 200*, *vou pensar*, *vou falar com o marido* (envia o vídeo para ele), *é golpe?*, *não tenho dinheiro agora*, *vai chorar?*, *funciona?*, *idade*, *bebé doente* (manda ao pediatra). Tudo o resto vai para a IA, com as mesmas regras.

**Recuperação** (só entre as 8h e as 21h, para quem mostrou interesse e ficou calada):
| Quando | Mensagem |
|---|---|
| 15 min | "Ficou alguma dúvida? 🤔 Veja este vídeo 👇" + vídeo |
| 2 h | "Esta noite vai ser igual às outras… ou a 1ª noite do plano?" + depoimento |
| ~23 h | "Como foi a noite com o bebé? 😴" (reabre a conversa) |
| ~47 h | "Vou fechar o seu atendimento… responda QUERO agora" |

## 5. Vídeos
- `midia/apresentacao.mp4` — o vídeo do plano (o mesmo da página de vendas).
- `midia/depoimentos/` — copia para aqui os vídeos/fotos/áudios de **clientes reais** (com autorização). O nome do ficheiro vira a legenda. O bot nunca repete o mesmo à mesma cliente.

## 6. Comandos do dono (`.menu`)
`.ensinar pergunta | resposta` · `.ensinados` · `.esquecer 3` · `.testar texto`
`.addprova` (a responder a foto/vídeo/áudio) · `.provas` · `.delprova 2`
`.mpesa 84… Nome` · `.emola 86… Nome` · `.mpesa off` · `.pagamento`
`.entregar 25884xxxxxxx` (ou só `.entregar` dentro da conversa) · `.clientes`
`.pausar 25884xxxxxxx 120` · `.retomar 25884xxxxxxx` · `.bot on|off` · `.seguimento on|off`

Se responderes tu à mão numa conversa, o bot cala-se nela 60 min.

## 7. Testar sem WhatsApp
```bash
npm run testar                  # simula 4 conversas completas
node testar.js "serve para gémeos?"
```

## 8. Hospedar
Servidor Node.js 20+ sempre ligado. Arranque: `npm start`. As pastas `auth/` e `database/` têm de ficar guardadas entre reinícios.
