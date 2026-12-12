# -*- coding: utf-8 -*-
"""Biblioteca de exercícios do e-book Bumbum Empinado em 21 Dias.

5 exercícios principais (com foto) + 16 variações = 21 movimentos.
"""

PRINCIPAIS = [
    {
        "id": "E1",
        "nome": "Ponte de glúteo",
        "foto": "exercicio-ponte.webp",
        "alvo": "Glúteo máximo (a parte grande e redonda do bumbum)",
        "porque": "É o exercício-rei para quem treina em casa. Trabalha o glúteo máximo sem carregar a lombar nem os joelhos e ensina o teu cérebro a “ligar” o bumbum. Tudo o resto do método depende de saberes fazer esta ponte bem.",
        "passos": [
            "Deita-te de costas no tapete, joelhos dobrados e pés no chão, afastados à largura da anca.",
            "Aproxima os calcanhares do bumbum até conseguires tocar neles com a ponta dos dedos.",
            "Encosta a lombar ao chão (encaixa a bacia, como se quisesses esconder a barriga).",
            "Empurra o chão com os calcanhares e sobe a anca até o corpo formar uma linha reta dos ombros aos joelhos.",
            "No topo, aperta o bumbum com força durante 1 a 2 segundos. Desce devagar, em 3 segundos, sem pousar totalmente.",
        ],
        "respira": "Solta o ar a subir, puxa o ar a descer.",
        "sente": "Na parte de baixo e no meio do bumbum. Se sentires mais a parte de trás da coxa, aproxima os pés; se sentires a frente da coxa, afasta-os um pouco.",
        "erros": [
            "Subir demasiado e arquear a lombar: o topo é quando o corpo fica reto, não mais.",
            "Empurrar com a ponta dos pés: o peso vai para os calcanhares.",
            "Fazer à pressa: a descida lenta é metade do resultado.",
        ],
        "facil": "Faz menos amplitude (sobe só até meio) e aumenta aos poucos.",
        "dificil": "Pausa de 3 segundos no topo, uma perna só, ou uma mochila com livros/garrafas em cima da anca.",
    },
    {
        "id": "E2",
        "nome": "Coice de burro (quatro apoios)",
        "foto": "exercicio-coice.webp",
        "alvo": "Glúteo máximo, sobretudo a parte de cima, que dá o efeito “empinado”",
        "porque": "Isola o glúteo de cada lado separadamente. É o exercício que mais ajuda a corrigir um lado mais fraco que o outro e a levantar a parte superior do bumbum.",
        "passos": [
            "Põe-te de quatro: mãos por baixo dos ombros, joelhos por baixo da anca.",
            "Contrai ligeiramente a barriga para as costas ficarem planas como uma mesa.",
            "Mantém o joelho dobrado a 90° e leva o pé em direção ao teto, como se quisesses carimbar a sola no teto.",
            "Sobe só até a coxa ficar alinhada com o tronco. Aperta o bumbum 1 segundo.",
            "Desce controlado até o joelho quase tocar o chão. Faz todas as repetições de um lado e troca.",
        ],
        "respira": "Solta o ar a levantar a perna, puxa o ar a descer.",
        "sente": "No bumbum do lado que trabalha, na parte de cima.",
        "erros": [
            "Arquear as costas para subir mais a perna: a lombar não deve mexer.",
            "Rodar a anca para o lado: as duas ancas apontam para o chão o tempo todo.",
            "Balançar a perna com embalo.",
        ],
        "facil": "Apoia os antebraços no chão em vez das mãos.",
        "dificil": "Garrafa de água de 1,5 L presa atrás do joelho, ou pausa de 2 segundos em cima.",
    },
    {
        "id": "E3",
        "nome": "Abdução deitada de lado",
        "foto": "exercicio-abducao.webp",
        "alvo": "Glúteo médio (a lateral do bumbum, que dá a forma redonda vista de frente e de trás)",
        "porque": "O glúteo médio enche a lateral da anca e “arredonda” o bumbum. Quase ninguém o treina, por isso é muitas vezes o músculo que dá a diferença mais rápida no espelho.",
        "passos": [
            "Deita-te de lado, com a cabeça apoiada no braço de baixo. Dobra a perna de baixo para teres equilíbrio.",
            "A perna de cima fica esticada, alinhada com o corpo (nem à frente, nem atrás).",
            "Roda ligeiramente o pé de cima para baixo, com o calcanhar a liderar.",
            "Sobe a perna até cerca de 40 cm, sem rodar a anca para trás.",
            "Desce devagar sem pousar. Faz todas as repetições e troca de lado.",
        ],
        "respira": "Solta o ar a subir, puxa o ar a descer.",
        "sente": "Na lateral e na parte de cima do bumbum, perto do osso da anca.",
        "erros": [
            "Subir a perna demasiado alto: passa o trabalho para o lado da cintura.",
            "Levar a perna para a frente: perde-se o glúteo médio e trabalha a coxa.",
            "Rolar o tronco para trás.",
        ],
        "facil": "Faz com a perna de cima dobrada.",
        "dificil": "Elástico acima dos joelhos ou caneleira (pode ser um saco com arroz atado ao tornozelo).",
    },
    {
        "id": "E4",
        "nome": "Agachamento sumô",
        "foto": "exercicio-sumo.webp",
        "alvo": "Glúteo máximo, glúteo médio e parte interna da coxa",
        "porque": "Com as pernas afastadas e os pés virados para fora, o agachamento passa a trabalhar muito mais o bumbum e muito menos a frente da coxa. É a versão do agachamento feita para quem quer bumbum, não pernas grossas.",
        "passos": [
            "Afasta os pés bem mais do que a largura dos ombros e vira as pontas dos pés para fora (cerca de 45°).",
            "Junta as mãos em frente ao peito ou segura uma garrafa/mochila ao centro.",
            "Desce empurrando a anca para trás e para baixo, com os joelhos a seguir a direção das pontas dos pés.",
            "Desce até as coxas ficarem paralelas ao chão (ou até onde conseguires com as costas direitas).",
            "Sobe empurrando o chão com os calcanhares e aperta o bumbum no topo.",
        ],
        "respira": "Puxa o ar a descer, solta o ar a subir.",
        "sente": "No bumbum e na parte interna das coxas.",
        "erros": [
            "Deixar os joelhos caírem para dentro.",
            "Inclinar o tronco muito para a frente.",
            "Levantar os calcanhares.",
        ],
        "facil": "Desce só até meio, ou até tocar uma cadeira atrás de ti.",
        "dificil": "Segura uma mochila com peso, faz 3 segundos a descer, ou junta pulsos no fundo.",
    },
    {
        "id": "E5",
        "nome": "Afundo para trás",
        "foto": "exercicio-afundo.webp",
        "alvo": "Glúteo máximo e coxa, uma perna de cada vez",
        "porque": "Dar o passo para trás (em vez de para a frente) protege o joelho e coloca mais trabalho no bumbum da perna da frente. Treina também equilíbrio e corrige diferenças entre lados.",
        "passos": [
            "Em pé, pés à largura da anca, mãos na cintura.",
            "Dá um passo grande para trás com uma perna, apoiando só a ponta do pé.",
            "Desce o joelho de trás em direção ao chão, com o tronco ligeiramente inclinado à frente.",
            "O joelho da frente fica por cima do tornozelo, sem passar muito da ponta do pé.",
            "Empurra o chão com o calcanhar da frente e volta à posição inicial. Alterna as pernas ou faz um lado de cada vez.",
        ],
        "respira": "Puxa o ar a descer, solta o ar a subir.",
        "sente": "No bumbum e na coxa da perna da frente.",
        "erros": [
            "Passo demasiado curto: o joelho da frente vai muito à frente.",
            "Joelho da frente a cair para dentro.",
            "Bater com o joelho de trás no chão.",
        ],
        "facil": "Apoia uma mão numa cadeira ou parede e desce menos.",
        "dificil": "Segura garrafas ou mochila; faz 2 segundos parada em baixo.",
    },
]

VARIACOES = [
    {
        "id": "V1", "nome": "Ponte com pausa", "base": "E1",
        "alvo": "Glúteo máximo",
        "passos": [
            "Posição da ponte de glúteo.",
            "Sobe e fica parada no topo 3 segundos, a apertar o bumbum com toda a força.",
            "Desce em 3 segundos. Isso é 1 repetição.",
        ],
        "dica": "A pausa obriga o glúteo a trabalhar mais tempo seguido: é uma das formas mais fáceis de aumentar a dificuldade sem peso.",
    },
    {
        "id": "V2", "nome": "Ponte unilateral (uma perna)", "base": "E1",
        "alvo": "Glúteo máximo de um lado de cada vez",
        "passos": [
            "Posição da ponte, mas estica uma perna no ar ou cruza o tornozelo por cima do outro joelho.",
            "Empurra com o calcanhar da perna apoiada e sobe a anca sem a deixar inclinar para o lado.",
            "Desce devagar. Faz todas as repetições e troca.",
        ],
        "dica": "Se uma perna faz menos repetições, começa sempre pela mais fraca e faz o mesmo número com a outra.",
    },
    {
        "id": "V3", "nome": "Ponte com pés elevados", "base": "E1",
        "alvo": "Glúteo máximo e parte de trás da coxa",
        "passos": [
            "Deita-te com os calcanhares em cima de uma cadeira, sofá baixo ou degrau.",
            "Sobe a anca até o corpo ficar em linha reta.",
            "Aperta 1 segundo e desce sem pousar o bumbum.",
        ],
        "dica": "Quanto mais alto o apoio, mais difícil. Começa com um degrau ou uma pilha de livros.",
    },
    {
        "id": "V4", "nome": "Hip thrust no sofá", "base": "E1",
        "alvo": "Glúteo máximo (é a versão mais forte da ponte)",
        "passos": [
            "Senta-te no chão com as costas encostadas ao sofá ou a uma cama firme; a parte de baixo das omoplatas fica na borda.",
            "Pés no chão, à largura da anca, joelhos dobrados. Coloca a mochila com peso em cima da anca.",
            "Empurra com os calcanhares e sobe até o tronco ficar paralelo ao chão; o queixo fica encostado ao peito.",
            "Aperta 2 segundos no topo e desce controlado.",
        ],
        "dica": "Confirma que o sofá não escorrega: encosta-o à parede. É o exercício principal da semana 2.",
    },
    {
        "id": "V5", "nome": "Frog pump (bomba de rã)", "base": "E1",
        "alvo": "Glúteo máximo, com muito pouco trabalho da coxa",
        "passos": [
            "Deitada de costas, junta as solas dos pés e deixa os joelhos caírem para os lados (como uma rã).",
            "Aproxima os pés do bumbum.",
            "Sobe a anca com movimentos curtos e rápidos, apertando o bumbum em cada subida.",
        ],
        "dica": "Ótimo para “queimar” no fim do treino: faz muitas repetições seguidas (20 a 30).",
    },
    {
        "id": "V6", "nome": "Marcha na ponte", "base": "E1",
        "alvo": "Glúteo máximo, glúteo médio e estabilidade da anca",
        "passos": [
            "Sobe para a posição de ponte e mantém a anca lá em cima.",
            "Levanta um pé do chão 5 a 10 cm, pousa, e levanta o outro, como se marchasses.",
            "A anca não pode descer nem inclinar. Cada pé que levanta conta 1.",
        ],
        "dica": "Se a anca descai, aproxima os pés do bumbum e vai mais devagar.",
    },
    {
        "id": "V7", "nome": "Coice com perna esticada", "base": "E2",
        "alvo": "Glúteo máximo, parte de cima e de baixo",
        "passos": [
            "De quatro apoios, estica uma perna para trás com a ponta do pé no chão.",
            "Levanta a perna esticada até à altura da anca, sem arquear as costas.",
            "Aperta o bumbum 1 segundo e desce.",
        ],
        "dica": "Imagina que a perna é longa e que queres empurrar a parede atrás de ti, não o teto.",
    },
    {
        "id": "V8", "nome": "Abdução de quatro apoios (fire hydrant)", "base": "E2",
        "alvo": "Glúteo médio e mínimo (lateral)",
        "passos": [
            "De quatro apoios, mantém o joelho dobrado a 90°.",
            "Abre a perna para o lado, como se fosses passar o joelho por cima de um obstáculo, até à altura da anca.",
            "Desce sem tocar o joelho no chão.",
        ],
        "dica": "O tronco não deve inclinar para o lado contrário. Se inclinar, sobe menos.",
    },
    {
        "id": "V9", "nome": "Concha (clamshell)", "base": "E3",
        "alvo": "Glúteo médio e rotadores da anca",
        "passos": [
            "Deitada de lado, joelhos dobrados a 45° e pés juntos, um em cima do outro.",
            "Mantendo os pés juntos, abre o joelho de cima como uma concha a abrir.",
            "Abre até onde conseguires sem rodar a anca para trás. Fecha devagar.",
        ],
        "dica": "Coloca a mão de cima na anca para sentires se ela roda; ela deve ficar parada.",
    },
    {
        "id": "V10", "nome": "Abdução em pé", "base": "E3",
        "alvo": "Glúteo médio",
        "passos": [
            "Em pé, com a mão apoiada numa parede ou cadeira.",
            "Com a perna esticada e o pé virado para a frente, leva a perna para o lado, cerca de 30 cm.",
            "Desce devagar sem pousar o pé.",
        ],
        "dica": "O tronco fica direito: se tens de inclinar o corpo para levantar mais a perna, sobe menos.",
    },
    {
        "id": "V11", "nome": "Agachamento sumô com pulsos", "base": "E4",
        "alvo": "Glúteo e parte interna da coxa",
        "passos": [
            "Faz a descida do agachamento sumô.",
            "Lá em baixo, sobe e desce só 5 a 10 cm, em movimentos curtos e contínuos.",
            "Não subas até ao topo até acabar a série.",
        ],
        "dica": "Arde, e é suposto. Mantém os joelhos abertos o tempo todo.",
    },
    {
        "id": "V12", "nome": "Agachamento até à cadeira", "base": "E4",
        "alvo": "Glúteo e coxa (aprende o movimento certo do agachamento)",
        "passos": [
            "Põe uma cadeira atrás de ti. Pés à largura dos ombros.",
            "Empurra a anca para trás e desce até tocar levemente a cadeira com o bumbum, sem te sentares.",
            "Sobe empurrando com os calcanhares.",
        ],
        "dica": "Excelente para quem tem joelhos sensíveis ou nunca agachou: a cadeira dá segurança e ensina a levar a anca para trás.",
    },
    {
        "id": "V13", "nome": "Afundo búlgaro", "base": "E5",
        "alvo": "Glúteo máximo (um dos exercícios mais fortes sem aparelhos)",
        "passos": [
            "De costas para o sofá ou cadeira, apoia a parte de cima do pé de trás no assento.",
            "O pé da frente fica cerca de um passo grande à frente.",
            "Desce o joelho de trás com o tronco ligeiramente inclinado para a frente.",
            "Sobe empurrando com o calcanhar da frente.",
        ],
        "dica": "Inclinar um pouco o tronco para a frente põe mais trabalho no bumbum; tronco direito trabalha mais a coxa.",
    },
    {
        "id": "V14", "nome": "Subida ao degrau (step-up)", "base": "E5",
        "alvo": "Glúteo máximo e coxa",
        "passos": [
            "Em frente a um degrau firme ou cadeira estável, encostada à parede.",
            "Põe o pé inteiro em cima e sobe empurrando com o calcanhar dessa perna, sem dar impulso com a de baixo.",
            "Desce devagar com a mesma perna. Faz todas as repetições e troca.",
        ],
        "dica": "Segurança primeiro: usa só superfícies que não escorregam nem abanam.",
    },
    {
        "id": "V15", "nome": "Peso morto romeno numa perna", "base": None,
        "alvo": "Glúteo máximo e parte de trás da coxa",
        "passos": [
            "Em pé numa perna, com o joelho ligeiramente dobrado. Segura uma garrafa na mão do lado contrário.",
            "Inclina o tronco para a frente levando a anca para trás, enquanto a outra perna vai esticada para trás.",
            "Desce até sentires a parte de trás da coxa esticar, com as costas direitas.",
            "Volta a subir apertando o bumbum.",
        ],
        "dica": "Apoia a mão livre na parede nas primeiras vezes. O segredo é empurrar a anca para trás, não dobrar as costas.",
    },
    {
        "id": "V16", "nome": "Good morning com mochila", "base": None,
        "alvo": "Glúteo, parte de trás da coxa e lombar (fortalece e protege as costas)",
        "passos": [
            "Em pé, pés à largura da anca, mochila nas costas e mãos nas alças.",
            "Com os joelhos ligeiramente dobrados, inclina o tronco para a frente levando a anca para trás.",
            "Desce até o tronco ficar quase paralelo ao chão, com as costas sempre direitas.",
            "Sobe apertando o bumbum.",
        ],
        "dica": "Pensa em “fechar uma porta com o bumbum”. Se sentires a lombar, desce menos.",
    },
]

TODOS = {e["id"]: e for e in PRINCIPAIS + VARIACOES}


def nome(eid):
    return TODOS[eid]["nome"]
