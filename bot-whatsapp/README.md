# 🌙 Bot Noites Tranquilas (WhatsApp, privado)

Bot que atende sozinho as clientes no **privado** do WhatsApp: responde a dúvidas, mostra o preço e a oferta, envia os dados de pagamento, recebe o comprovativo, avisa-te e entrega o ebook quando confirmas. Liga-se por **código de pareamento**, como o WhatsApp Web (igual ao BotCleiton).

## 1. Instalar e ligar
```bash
npm install
npm start
```
1. Escreve o número do WhatsApp **do bot** com 258 (ex.: `258841234567`).
2. Aparece um **código de pareamento**.
3. No telemóvel desse número: **WhatsApp › Dispositivos ligados › Ligar dispositivo › Ligar com número de telefone** › escreve o código.
4. Pronto: o bot fica ligado. A sessão fica guardada na pasta `auth/`.

> ⚠️ A pasta `auth/` é o *login* do WhatsApp. Quem a tiver controla o número. Nunca a partilhes nem a envies em zips.

## 2. Configurar (`config.js`)
- `dono`: o teu número pessoal (recebe os comprovativos e pode dar comandos).
- `pagamento`: os teus números M-Pesa / e-Mola e o nome do titular.
- `produto`: preço, preço antigo, nome da promoção, link da página.
- O ebook que é entregue está em `entregavel/Noites-Tranquilas.pdf`.

### IA (opcional, para perguntas que o bot não conhece)
Cria uma chave grátis em https://console.groq.com/keys e, no servidor, define a variável de ambiente:
```
GROQ_API_KEY=a_tua_chave
```
Nunca escrevas a chave dentro do código. Sem chave, o bot usa as respostas prontas + as que lhe ensinares + o menu.

## 3. Como o bot atende
1. **Respostas ensinadas por ti** (comando `.ensinar`) — têm prioridade.
2. **Respostas prontas** (em `lib/respostas.js`): saudação, preço, oferta, o que vem no guia, como pagar, comprovativo, entrega, idade, "vou ter de deixar chorar?", resultados, depoimentos, garantia, "é golpe?", "está caro", bebé doente, falar com uma pessoa, obrigada, parar. A cliente também pode responder com números do menu (1 a 7).
3. **IA** (se tiver chave) para o resto.
4. Se nada servir, mostra o **menu**.

Mais:
- Junta mensagens seguidas da mesma cliente e responde a tudo de uma vez, com "a escrever…" como uma pessoa.
- Atende várias clientes ao mesmo tempo (cada conversa tem a sua fila).
- **Foto/print** de uma cliente = comprovativo → responde, reencaminha para ti e diz-te o comando para entregar.
- **Seguimento:** a quem mostrou interesse e ficou calada, manda até 3 mensagens (25 min, 3 h, 22 h depois), só entre as 8h e as 21h (hora de Maputo). Para quando ela responde, paga ou diz "parar".
- Se **tu** escreveres numa conversa a partir do telemóvel do bot, o bot cala-se nessa conversa durante 60 min.
- Ignora grupos (só privado).

## 4. Comandos do dono
Envia do teu número (`dono`) para o bot, ou escreve no próprio telemóvel do bot. `.menu` mostra tudo.

| Comando | O que faz |
|---|---|
| `.ensinar pergunta \| resposta` | Ensina uma resposta nova |
| `.ensinados` / `.esquecer 3` | Lista / apaga respostas ensinadas |
| `.testar quanto custa?` | Mostra o que o bot responderia |
| `.addprova legenda` (a responder a foto/vídeo/áudio) | Guarda um depoimento **real** |
| `.addprova texto — Nome, Cidade` | Guarda um depoimento de texto |
| `.provas` / `.delprova 2` | Lista / apaga depoimentos |
| `.entregar 25884xxxxxxx` | Confirma o pagamento e envia o ebook (dentro da conversa da cliente basta `.entregar`) |
| `.clientes` | Quantas estão em cada fase |
| `.pausar 25884xxxxxxx 120` / `.retomar 25884xxxxxxx` | Cala / volta a ligar o bot com uma cliente |
| `.bot on\|off` · `.seguimento on\|off` | Liga/desliga respostas / seguimentos |

## 5. Testar sem WhatsApp
```bash
npm run testar                         # corre ~25 perguntas típicas
node testar.js "serve para gémeos?"    # vê a resposta completa a uma pergunta
```

## 6. Hospedar
Qualquer servidor Node.js 20+ que fique sempre ligado (VPS, Railway, Render com disco, Discloud, Square Cloud…):
- comando de arranque: `npm start`;
- a pasta `auth/` e a pasta `database/` têm de **persistir** entre reinícios;
- na primeira vez precisas da consola para escrever o número e ver o código.

## Regras (para não teres problemas)
- Depoimentos: só reais e com autorização. Enquanto não houver, o bot fala da garantia.
- Sem cronómetros falsos nem "últimas vagas" inventadas. O bot usa urgência verdadeira (a promoção, "hoje à noite já pode começar").
- Sem promessas médicas: em febre, dor ou problemas de respiração, o bot manda falar com o pediatra.
- Não mandes mensagens a quem não te escreveu primeiro: o WhatsApp bane números que fazem spam.
