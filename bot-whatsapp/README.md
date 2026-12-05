# 🌙 Bot Noites Tranquilas — WhatsApp (privado)

Agente de IA (Gemini ou DeepSeek) que atende sozinho as clientes no privado, como um WhatsApp Business: a IA escreve cada resposta, usando o que lhe ensinas com `.ensinar` e as respostas prontas como base. Sem chave de IA, usa as respostas prontas.

O bot: prende a atenção, mostra o plano, envia o vídeo, quebra objeções, envia os dados de pagamento, recebe o comprovativo, avisa-te e entrega o ebook. Recupera quem fica calada. Liga-se por **código de pareamento**, como o BotCleiton.

## 1. Ligar (igual ao BotCleiton)
> 💻 **Windows:** basta 2 cliques em `INSTALAR-E-LIGAR.bat` (faz tudo sozinho).

```bash
npm install
node index.js
```
1. Só na 1ª vez: `🧠 Qual IA?` → **1** Gemini ou **2** DeepSeek → cola a chave (fica guardada).
   Depois `👑 Digite o SEU número (dono)` → o teu número pessoal (de onde mandas os comandos).
2. `📱 Digite o número com DDI (ex: 258879468903):` → escreve o número do bot.
3. `✅ Código de pareamento: XXXXXXXX` → no telemóvel: *Dispositivos ligados › Ligar dispositivo › Ligar com número de telefone* → escreve o código. Pronto.

Para trocar a chave da IA: `node index.js --configurar`.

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

A chave é pedida ao iniciar (`node index.js`) e fica em `database/ia.json` (não vai para o GitHub). Também aceita a variável `IA_API_KEY` no servidor.
Sem chave o bot funciona na mesma, só com as respostas prontas e as ensinadas.

## 4. Como vende (AIDA, mensagens curtas)
1. **Atenção:** "Olá! O seu bebé acorda quantas vezes por noite? 1️⃣ 2️⃣ 3️⃣"
2. **Interesse:** "5 ou mais… a culpa não é sua — ele só ainda não sabe voltar a dormir sozinho."
3. **Desejo:** o que vem no guia + vídeo de 50 s + preço ~900~ ➜ 219 MT
4. **Ação:** "Responda *QUERO*" → dados M-Pesa/e-Mola → a cliente envia o **comprovativo** → "aguarde, estamos a verificar" → tu confirmas → o bot envia "está tudo ok" + o ebook

### Verificação do pagamento (padrão)
1. A cliente diz "já fiz a transferência" ou envia o comprovativo → o bot responde: *⏳ Aguarde um momento, estamos a verificar o seu pagamento…*
2. Tu recebes no teu número o comprovativo + o comando pronto.
3. Confirmas no M-Pesa/e-Mola e respondes `.entregar 2588…` (ou respondes à mensagem com `.entregar`).
4. O bot manda à cliente *✅ Pagamento verificado, está tudo ok!* + o ebook + a dica do Dia 1.

> Se um dia quiseres que entregue sozinho: `entregaAutomatica: true` no `config.js` (confere valor, número e comprovativo repetido).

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
**Com a IA ligada podes falar normal com o bot** (do teu número de dono): *"mete o meu mpesa 841234567 em nome de Ana"*, *"manda o ebook ao 258841234567"*, *"como estão as vendas?"* — a IA percebe e executa o comando certo.

Os comandos estão na pasta **`comandos/`**, um ficheiro por comando (como no BotCleiton). Para criar um novo, copia um ficheiro, muda o `comando` e o `run`, e manda `.recarregar`.

Funcionam **só** do teu número de dono (pedido no `node index.js`, ou `.dono 258…`) ou do próprio telemóvel do bot. Se uma cliente escrever `.menu`, recebe o menu de cliente.

`.menu` · `.ping` · `.dono 258…` · `.recarregar`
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

## 8. Ligado 24h (mesmo contigo offline)
O bot funciona como o WhatsApp Web: **não precisas de estar online** nem com o WhatsApp aberto. Só precisa que o **programa** continue a correr no servidor.

- Se a ligação cair, o bot **religa sozinho** (para sempre) e avisa-te se esteve fora mais de 2 min.
- Para o processo nunca morrer (fechar o terminal, erro, servidor reiniciar), liga com o **PM2**:
```bash
npm install
node index.js        # 1ª vez: chave da IA + código de pareamento. Depois Ctrl+C
npm run 24h          # liga em segundo plano, 24h, religa sozinho
npm run logs         # ver o terminal do bot
npm run parar        # parar
```
- **No PC com Windows (sem comandos):** 2 cliques em **`INSTALAR-E-LIGAR.bat`** → instala o Node.js (se faltar), instala o bot, põe o PC a não dormir na corrente, faz o bot ligar sozinho com o Windows e liga-o. Não feches a janela preta (podes minimizar). Para só ligar: `iniciar-24h.bat`.
- Painel de hospedagem (Discloud, Pterodactyl, Render…): comando de arranque `node index.js` e ativa o "reiniciar automático". Se o painel pedir porta, o bot abre a `PORT` sozinho.
- ⚠️ Liga o bot **só num sítio**. Se estiver ligado no PC e no servidor ao mesmo tempo, os dois derrubam-se um ao outro.

## Não responde? (ver o terminal)
Cada mensagem que chega aparece no terminal assim:
```
📩 Ana (258841234567): Olá
   💬 respondi: Olá, Ana! 👋💛
```
- **Não aparece nada** → a mensagem não chegou ao bot: confirma que mandaste para o número do bot, de OUTRO número (não do próprio bot), e que diz `✅ Conectado com sucesso`. Se não, apaga a pasta `auth/` e liga de novo.
- `⚠️ … chegou encriptada` → normal nos primeiros minutos depois de ligar; manda outra mensagem.
- `⏸️ bot desligado` → manda `.bot on`. `⏸️ conversa em pausa` → manda `.retomar`.
- Se mandas do número que puseste em `dono`, o bot trata-te como chefe (responde "Olá, chefe!"), não como cliente.
