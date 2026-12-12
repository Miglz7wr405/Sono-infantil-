# -*- coding: utf-8 -*-
"""Plano de 21 dias. Cada dia: título, foco, blocos de exercícios e nota.

Formato de cada exercício: (id, séries, repetições, descanso)
tipo "circuito": lista de (id, repetições) feitas seguidas, X voltas.
"""

AQUECIMENTO = [
    ("Marcha no lugar a levantar bem os joelhos", "60 segundos"),
    ("Círculos com a anca (mãos na cintura)", "10 para cada lado"),
    ("Ponte de glúteo lenta, sem pausa", "10 repetições"),
    ("Abdução de quatro apoios (fire hydrant)", "8 por perna"),
    ("Agachamento até à cadeira, sem peso", "10 repetições"),
]

ALONGAMENTO = [
    ("Joelho ao peito, deitada de costas", "30 s cada perna"),
    ("Figura 4: tornozelo cruzado sobre o joelho, puxar a perna de baixo para o peito", "30 s cada lado"),
    ("Posição da criança (sentada nos calcanhares, braços esticados à frente)", "40 s"),
    ("Afundo baixo com a anca à frente (alonga a frente da anca)", "30 s cada lado"),
]

SEMANAS = [
    {
        "n": 1, "nome": "ATIVAR",
        "objetivo": "Acordar o glúteo. Aprender a sentir o bumbum a trabalhar em cada exercício.",
        "esperar": "Nos primeiros dias vais sentir o bumbum dorido, sobretudo depois dos dias 1 e 3. É bom sinal: quer dizer que o glúteo voltou a trabalhar. Os exercícios vão parecer \u201cfáceis\u201d de força mas difíceis de coordenar, e isso é normal. No fim da semana deves sentir o glúteo a ligar logo nas primeiras repetições, sem precisares de pensar muito. Se ainda sentes mais a coxa ou a lombar, repete os dias 5 e 6 antes de avançar.",
        "regras": [
            "Ritmo lento: 2 segundos a subir, 1 segundo de pausa a apertar, 3 segundos a descer.",
            "Sem peso extra. Esta semana a carga é a tua concentração.",
            "Descanso de 30 a 45 segundos entre séries.",
            "Se não sentires o glúteo, pára, toca no bumbum com a mão e repete mais devagar.",
        ],
    },
    {
        "n": 2, "nome": "CONSTRUIR",
        "objetivo": "Dar ao músculo uma razão para crescer: mais carga, mais séries, uma perna de cada vez.",
        "esperar": "Esta é a semana mais exigente. Os treinos têm mais séries e a mochila entra em cena, por isso o bumbum vai estar mais cansado. Come bem, sobretudo proteína, e respeita o dia 11 de descanso. É nesta semana que muitas mulheres começam a notar o bumbum mais firme e a calça a assentar de outra forma atrás. Vais também perceber se tens um lado mais fraco: é normal e corrige-se começando sempre por ele.",
        "regras": [
            "Começa a usar a mochila com peso (livros, garrafas de água ou um saco de arroz/farinha).",
            "As últimas 2 repetições de cada série devem custar. Se forem fáceis, aumenta a carga ou faz pausa.",
            "Descanso de 45 a 60 segundos entre séries.",
            "Exercícios de uma perna: começa sempre pela perna mais fraca.",
        ],
    },
    {
        "n": 3, "nome": "ESCULPIR",
        "objetivo": "Definir e arredondar: circuitos, pausas e acabamentos que trabalham todas as partes do glúteo.",
        "esperar": "Os circuitos aceleram o coração e fazem suar mais: tem água por perto. O bumbum vai \u201carder\u201d nos finalizadores, e é exatamente isso que queremos. Já conheces todos os exercícios, por isso podes concentrar-te na qualidade de cada repetição. O dia 20 é um desafio: completa-o mesmo que tenhas de descansar mais entre voltas. No dia 21 vais comparar tudo com o dia 0.",
        "regras": [
            "Nos circuitos, faz os exercícios seguidos, sem descanso, e descansa 60 a 90 s no fim da volta.",
            "Mantém a técnica mesmo cansada: é melhor fazer menos repetições bem feitas.",
            "Os acabamentos (“finalizadores”) devem deixar o bumbum a arder.",
            "Bebe água entre voltas.",
        ],
    },
]

# Dias. tipo: treino | ativo | checkpoint
DIAS = [
    # ---------------- SEMANA 1 ----------------
    {"d": 1, "tipo": "treino", "titulo": "Ligar o glúteo", "foco": "Glúteo máximo + lateral",
     "ex": [("E1", 3, "15", "40 s"), ("E2", 3, "12 por perna", "40 s"), ("E3", 3, "15 por lado", "30 s"), ("V9", 2, "15 por lado", "30 s")],
     "final": "Ponte isométrica: sobe e fica parada no topo 30 segundos.",
     "nota": "Hoje não interessa cansar. Interessa sentir. Faz cada repetição como se fosse a única."},
    {"d": 2, "tipo": "treino", "titulo": "Agachar do jeito certo", "foco": "Glúteo + interior da coxa",
     "ex": [("V12", 3, "12", "40 s"), ("E4", 3, "12", "40 s"), ("V8", 3, "12 por perna", "30 s"), ("V1", 3, "10", "40 s")],
     "final": "30 segundos parada lá em baixo no agachamento sumô.",
     "nota": "A cadeira atrás de ti ensina a levar a anca para trás. Este é o segredo para o agachamento trabalhar o bumbum e não a frente da coxa."},
    {"d": 3, "tipo": "treino", "titulo": "Uma perna de cada vez", "foco": "Equilíbrio entre lados",
     "ex": [("E1", 3, "15", "40 s"), ("E5", 3, "8 por perna", "45 s"), ("E3", 3, "15 por lado", "30 s"), ("V5", 2, "20", "30 s")],
     "final": "Repara: há um lado mais fraco? Aponta no diário.",
     "nota": "No afundo, apoia-te numa cadeira se precisares. Equilíbrio também se treina."},
    {"d": 4, "tipo": "ativo", "titulo": "Descanso ativo", "foco": "Recuperar",
     "ex": [], "final": "",
     "nota": "Caminhada de 20 a 30 minutos (ao mercado, à igreja, com as crianças) + a sequência de alongamentos. O músculo cresce no descanso, não durante o treino."},
    {"d": 5, "tipo": "treino", "titulo": "Força sem peso", "foco": "Glúteo máximo",
     "ex": [("V2", 3, "8 por perna", "45 s"), ("E2", 3, "15 por perna", "40 s"), ("E4", 3, "15", "40 s"), ("V9", 3, "15 por lado", "30 s")],
     "final": "Ponte isométrica 40 segundos.",
     "nota": "A ponte numa perna é difícil no início. Se não conseguires 8, faz as que conseguires com boa técnica e completa com ponte normal."},
    {"d": 6, "tipo": "treino", "titulo": "Lateral redonda", "foco": "Glúteo médio",
     "ex": [("V12", 3, "12", "40 s"), ("E5", 3, "10 por perna", "45 s"), ("V8", 3, "12 por perna", "30 s"), ("V1", 3, "12", "40 s")],
     "final": "Abdução deitada: 20 repetições por lado, sem parar.",
     "nota": "Amanhã é dia de medir. Prepara a fita métrica e o telemóvel para as fotos."},
    {"d": 7, "tipo": "checkpoint", "titulo": "Primeiro balanço", "foco": "Medir e descansar",
     "ex": [], "final": "",
     "nota": "Descanso total. Tira as fotos (frente, lado, costas) no mesmo sítio e com a mesma luz do dia 0 e regista as medidas na ficha. Ainda não esperes grandes mudanças na fita: esta semana preparou o terreno. O sinal de que está a funcionar é sentires o bumbum dorido e não a lombar."},
    # ---------------- SEMANA 2 ----------------
    {"d": 8, "tipo": "treino", "titulo": "Entra a carga", "foco": "Glúteo máximo",
     "ex": [("V4", 4, "12", "60 s"), ("V13", 3, "8 por perna", "60 s"), ("E3", 3, "20 por lado", "30 s"), ("V5", 3, "20", "30 s")],
     "final": "Hip thrust sem peso: máximo de repetições em 40 segundos.",
     "nota": "Primeiro dia com mochila. Começa com pouco peso (3 a 5 kg) e confirma que o sofá está encostado à parede."},
    {"d": 9, "tipo": "treino", "titulo": "Bumbum de trás", "foco": "Glúteo + parte de trás da coxa",
     "ex": [("E4", 4, "12 com mochila", "60 s"), ("V7", 3, "15 por perna", "40 s"), ("V15", 3, "10 por perna", "45 s"), ("V9", 3, "15 por lado", "30 s")],
     "final": "Agachamento sumô com pulsos: 30 segundos.",
     "nota": "No peso morto romeno, as costas ficam direitas o tempo todo. Apoia-te na parede se precisares."},
    {"d": 10, "tipo": "treino", "titulo": "Volume", "foco": "Glúteo máximo + médio",
     "ex": [("V2", 4, "10 por perna", "45 s"), ("E5", 4, "10 por perna", "60 s"), ("V8", 3, "15 por perna", "30 s"), ("V6", 3, "16 passos", "40 s")],
     "final": "Ponte com pausa: 10 repetições com 5 segundos em cima.",
     "nota": "Hoje são 4 séries nos principais. É normal o treino durar mais 2 ou 3 minutos."},
    {"d": 11, "tipo": "ativo", "titulo": "Descanso ativo", "foco": "Recuperar",
     "ex": [], "final": "",
     "nota": "Caminhada de 30 minutos + alongamentos. Se tiveres pouco tempo, faz a Rotina de 10 Minutos (bónus) em vez da caminhada."},
    {"d": 12, "tipo": "treino", "titulo": "Pausas que constroem", "foco": "Glúteo máximo",
     "ex": [("V4", 4, "12 (pausa 2 s)", "60 s"), ("V14", 3, "10 por perna", "45 s"), ("V10", 3, "15 por perna", "30 s"), ("V11", 3, "20 pulsos", "30 s")],
     "final": "Frog pump: 30 repetições seguidas.",
     "nota": "A pausa de 2 segundos no topo do hip thrust faz mais diferença do que juntar peso. Não a saltes."},
    {"d": 13, "tipo": "treino", "titulo": "Cadeia de trás", "foco": "Glúteo + coxa posterior",
     "ex": [("V16", 3, "12", "45 s"), ("V13", 3, "10 por perna", "60 s"), ("E2", 3, "20 por perna", "30 s"), ("V1", 3, "12", "40 s")],
     "final": "Ponte isométrica: 60 segundos.",
     "nota": "No good morning, desce só até onde as costas continuam direitas."},
    {"d": 14, "tipo": "checkpoint", "titulo": "Segundo balanço", "foco": "Medir e descansar",
     "ex": [], "final": "",
     "nota": "Descanso total. Fotos e medidas. Compara com o dia 7. Nesta altura muitas mulheres notam o bumbum mais firme ao toque e a calça a assentar de outra forma atrás, mesmo antes de a fita mudar. Se a fita da cintura baixou e a da anca subiu, estás no caminho certo."},
    # ---------------- SEMANA 3 ----------------
    {"d": 15, "tipo": "treino", "titulo": "Circuito redondo", "foco": "Todo o glúteo",
     "circuito": {"voltas": 4, "descanso": "60 a 90 s entre voltas",
                  "ex": [("V4", "15 com mochila"), ("V11", "20 pulsos"), ("V7", "15 por perna"), ("V5", "25")]},
     "final": "Ponte isométrica: 45 segundos.",
     "nota": "Circuito: faz os 4 exercícios seguidos, descansa no fim e repete. Mantém a técnica limpa até à última volta."},
    {"d": 16, "tipo": "treino", "titulo": "Uma perna, força total", "foco": "Glúteo máximo",
     "ex": [("V13", 3, "12 por perna", "60 s"), ("V15", 3, "12 por perna", "45 s"), ("E3", 3, "25 por lado", "30 s")],
     "final": "Finalizador: 60 segundos de ponte isométrica + 20 frog pumps.",
     "nota": "Hoje são só 3 exercícios, mas pesados. Usa a mochila no búlgaro se conseguires."},
    {"d": 17, "tipo": "treino", "titulo": "Circuito lateral", "foco": "Glúteo médio + máximo",
     "circuito": {"voltas": 4, "descanso": "60 a 90 s entre voltas",
                  "ex": [("V2", "12 por perna"), ("E5", "12 por perna"), ("V8", "15 por perna"), ("V6", "20 passos")]},
     "final": "Concha: 20 por lado.",
     "nota": "Se 4 voltas forem demais, faz 3. Na próxima semana já fazes 4."},
    {"d": 18, "tipo": "ativo", "titulo": "Descanso ativo", "foco": "Recuperar",
     "ex": [], "final": "",
     "nota": "Caminhada de 30 minutos + alongamentos. Faltam só 3 dias: dorme bem e come proteína em todas as refeições."},
    {"d": 19, "tipo": "treino", "titulo": "Até ao limite", "foco": "Glúteo máximo",
     "ex": [("V4", 4, "15 (a última série até não conseguires mais)", "60 s"), ("V14", 3, "12 por perna", "45 s"), ("V9", 3, "20 por lado", "30 s"), ("V11", 2, "30 pulsos", "30 s")],
     "final": "Abdução deitada: 30 por lado.",
     "nota": "“Até não conseguires mais” quer dizer até a técnica começar a falhar, não até doer a lombar."},
    {"d": 20, "tipo": "treino", "titulo": "Desafio dos 100", "foco": "Resistência do glúteo",
     "circuito": {"voltas": 5, "descanso": "60 s entre voltas",
                  "ex": [("E1", "20"), ("E4", "15"), ("E2", "10 por perna"), ("V8", "10 por perna")]},
     "final": "No fim fizeste 100 pontes, 75 agachamentos e 100 coices. Aponta o tempo que levaste.",
     "nota": "Divide como quiseres, mas completa as 5 voltas. Este é o dia que mostra o quanto já ficaste mais forte."},
    {"d": 21, "tipo": "checkpoint", "titulo": "Dia da vitória", "foco": "Teste final, medir e celebrar",
     "ex": [("E1", 2, "o máximo com boa técnica", "90 s"), ("V2", 1, "o máximo por perna", "90 s")],
     "final": "Compara com o dia 1: quantas pontes fazes agora? Quantas pontes numa perna?",
     "nota": "Faz o teste, depois tira as fotos finais e mede tudo. Põe a foto do dia 0 ao lado da de hoje. Depois lê o capítulo “E depois dos 21 dias?” para continuar a evoluir."},
]

# Rotina bónus de 10 minutos
ROTINA_10 = [
    ("E1", "45 s"), ("E2", "30 s cada perna"), ("E4", "45 s"), ("E3", "30 s cada lado"),
    ("V5", "45 s"),
]
