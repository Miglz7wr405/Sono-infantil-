# -*- coding: utf-8 -*-
"""Gera o e-book (PDF) e a capa (PNG/JPG) do Bumbum Empinado em 21 Dias.

Uso:  python3 gerar.py
Saída: saida/Bumbum-Empinado-21-Dias.pdf, saida/capa.png, saida/capa.jpg
Precisa de Node + Playwright (o Chromium faz a paginação e o PDF).
"""
import html
import os
import re
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)

from conteudo_exercicios import PRINCIPAIS, VARIACOES, TODOS, nome  # noqa: E402
from conteudo_plano import AQUECIMENTO, ALONGAMENTO, SEMANAS, DIAS, ROTINA_10  # noqa: E402
import conteudo_textos as T  # noqa: E402

IMG = "file://" + os.path.abspath(os.path.join(AQUI, "..", "public", "img"))
SAIDA = os.path.join(AQUI, "saida")
TITULO = "Bumbum Empinado em 21 Dias"
SUB = "O Método ACS: Ativar, Construir, Esculpir"
WHATSAPP_TXT = "Dúvidas? Fala connosco no WhatsApp: é o mesmo número onde recebeste este e-book."

e = html.escape

CSS = r"""
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Inter:wght@400;500;600;700&display=block');
@page { size: 148mm 210mm; margin: 15mm 13mm 17mm;
  @bottom-center { content: counter(page); font: 600 8.5pt Inter, sans-serif; color: #b07a92; }
  @top-right { content: string(cap); font: 600 7pt Montserrat, sans-serif; letter-spacing: .12em; color: #c9a3b5; text-transform: uppercase; }
}
@page full { @bottom-center { content: none } @top-right { content: none } }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 400 10.4pt/1.55 Inter, sans-serif; color: #2b1424; background: #fff; hyphens: auto; }
h1, h2, h3, h4 { font-family: Montserrat, sans-serif; color: #2a0820; line-height: 1.2; break-after: avoid; }
h2.cap { font-size: 19pt; font-weight: 900; margin: 0 0 4mm; string-set: cap content(); }
h3 { font-size: 12.4pt; font-weight: 800; margin: 5mm 0 2mm; color: #8e1450; }
h4 { font-size: 10pt; margin: 3mm 0 1mm; }
p { margin: 0 0 2.6mm; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 3mm; padding-left: 5mm; }
li { margin-bottom: 1.2mm; }
b { color: #2a0820; }
.lead { font-size: 11.4pt; line-height: 1.55; color: #4a2340; }
.destaque { border-left: 3px solid #e91e63; padding: 1mm 0 1mm 3.5mm; font-weight: 600; color: #8e1450; }
.caixa { background: #fbeef3; border: 1px solid #f2cddc; border-radius: 3mm; padding: 3.5mm 4mm; margin: 3mm 0 4mm; break-inside: avoid; }
.caixa.ouro { background: #fff6e0; border-color: #f0d79a; }
.pb { break-before: page; }
.avoid { break-inside: avoid; }
.eyebrow { font: 800 7.5pt Montserrat, sans-serif; letter-spacing: .2em; color: #e91e63; text-transform: uppercase; margin-bottom: 1.5mm; }

/* tabelas */
table.tab { width: 100%; border-collapse: collapse; margin: 2mm 0 4mm; font-size: 9.3pt; break-inside: avoid; }
.tab th { background: #2a0820; color: #ffd275; text-align: left; font: 700 7.8pt Montserrat, sans-serif; letter-spacing: .04em; padding: 2mm 2.4mm; }
.tab td { border-bottom: 1px solid #f0dbe4; padding: 1.8mm 2.4mm; vertical-align: top; }
.tab tr:nth-child(even) td { background: #fdf3f7; }
.tab td.n { white-space: nowrap; font-weight: 700; color: #8e1450; }

/* capa e aberturas (página inteira) */
.ph { page: full; height: 170mm; break-after: page; }
.ph .mk { font-size: 2px; color: transparent; }
.ph .cp { font-size: 2px; color: transparent; string-set: cap content(); }
.full { width: 148mm; height: 210mm; position: relative; overflow: hidden; break-after: page; }
.capa { background: radial-gradient(120% 70% at 70% 12%, #a3195b 0%, #6a0d40 40%, #3a0828 75%, #22051a 100%); color: #fff; }
.capa .foto { position: absolute; left: 0; right: 0; bottom: 0; height: 68%; -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 26%); mask-image: linear-gradient(180deg, transparent 0%, #000 26%);
  background: url(IMGDIR/hero-ponte.webp) center 62%/cover no-repeat; }
.capa .foto::after { content: ""; position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(60,8,40,.35) 0%, rgba(43,6,29,0) 45%, rgba(25,3,17,.7) 86%, #190311 100%); }
.capa .topo { position: absolute; top: 14mm; left: 12mm; right: 12mm; text-align: center; z-index: 2; }
.capa .selo { display: inline-block; font: 800 7pt Montserrat; letter-spacing: .28em; color: #ffd275; border: 1px solid rgba(255,210,117,.55); border-radius: 20mm; padding: 1.6mm 4mm; margin-bottom: 6mm; }
.capa h1 { margin: 0; font-weight: 900; line-height: .92; letter-spacing: -.01em; color: #fff; }
.capa h1 .a { display: block; font-size: 43pt; background: linear-gradient(180deg, #ffe7a3, #e2a93b); -webkit-background-clip: text; color: transparent; }
.capa h1 .b { display: block; font-size: 38pt; color: #ff5a9a; }
.capa h1 .c { display: block; font-size: 25pt; color: #fff; margin-top: 2mm; letter-spacing: .02em; }
.capa .linha { width: 26mm; height: 1px; background: #ffd275; margin: 5mm auto 3mm; opacity: .8; }
.capa .sub { font: 700 8pt Montserrat; letter-spacing: .22em; color: #fbd6e5; }
.capa .rodape { position: absolute; bottom: 11mm; left: 0; right: 0; text-align: center; z-index: 2; }
.capa .rodape .m { font: 800 8.5pt Montserrat; letter-spacing: .3em; color: #ffd275; }
.capa .rodape .s { font: 500 7.5pt Inter; color: #f3c9da; margin-top: 1.5mm; letter-spacing: .06em; }

.abertura { background: linear-gradient(160deg, #3a0a29 0%, #1a0414 70%); color: #fff; padding: 0 14mm; display: flex; flex-direction: column; justify-content: center; }
.abertura .num { font: 900 70pt Montserrat; color: transparent; -webkit-text-stroke: 1.2px #ffd275; line-height: 1; opacity: .9; }
.abertura .tag { font: 800 7.5pt Montserrat; letter-spacing: .28em; color: #ff5a9a; margin: 4mm 0 2mm; }
.abertura h2 { font: 900 24pt/1.08 Montserrat; color: #fff; margin: 0 0 5mm; string-set: cap content(); }
.abertura p { color: #f0cfdd; font-size: 10.4pt; max-width: 100mm; }
.abertura .barra { width: 18mm; height: 3px; background: #e91e63; margin-bottom: 5mm; }

/* índice */
.indice { list-style: none; padding: 0; margin: 0; }
.indice li { display: flex; align-items: baseline; gap: 2mm; padding: 1.6mm 0; border-bottom: 1px dotted #e6c5d4; margin: 0; font-size: 9.8pt; }
.indice li span.t { flex: 1; }
.indice li .k { font: 800 8pt Montserrat; color: #e91e63; width: 9mm; }
.indice li .pg { font-weight: 700; color: #8e1450; }
.mk { font-size: 2px; line-height: 0; color: transparent; }
.pgref { font-weight: 700; color: #8e1450; }

/* anatomia e método */
.musc { border: 1px solid #f0dbe4; border-left: 3px solid #e91e63; border-radius: 0 3mm 3mm 0; padding: 2mm 4mm 1mm; margin-bottom: 3mm; break-inside: avoid; background: #fff; }
.musc h3 { margin-top: 1.5mm; }
.fase { border-radius: 3mm; padding: 3.5mm 4.5mm; margin-bottom: 3mm; color: #fff; break-inside: avoid; }
.fase span { font: 800 7pt Montserrat; letter-spacing: .25em; opacity: .85; }
.fase h3 { color: #ffd275; font-size: 15pt; margin: 1mm 0 1.5mm; }
.fase p { margin: 0; color: #fde4ee; }
.f1 { background: linear-gradient(135deg, #8e1450, #5c0b37); }
.f2 { background: linear-gradient(135deg, #6a0f42, #3a0a29); }
.f3 { background: linear-gradient(135deg, #3a0a29, #1a0414); }
ol.princ { padding-left: 5mm; }
ol.princ li { margin-bottom: 2.2mm; }

/* exercícios */
.exo { break-before: page; }
.exo .cab { display: flex; align-items: center; gap: 3mm; margin-bottom: 2mm; }
.exo .id { font: 900 9pt Montserrat; background: #e91e63; color: #fff; border-radius: 2mm; padding: 1mm 2.2mm; }
.exo h2 { font-size: 16pt; font-weight: 900; margin: 0; }
.exo img { width: 100%; height: 60mm; object-fit: cover; border-radius: 3mm; display: block; margin: 1mm 0 3mm; }
.exo .alvo { font-size: 9.4pt; color: #8e1450; font-weight: 600; margin-bottom: 2mm; }
.exo ol { padding-left: 5mm; }
.exo .duo { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; margin-top: 2mm; }
.exo .duo div { background: #fbeef3; border-radius: 2.5mm; padding: 2.4mm 3mm; font-size: 9.2pt; }
.exo .duo div b { display: block; font: 800 7.5pt Montserrat; letter-spacing: .08em; color: #8e1450; margin-bottom: .8mm; text-transform: uppercase; }
.exo .mini { font-size: 9.6pt; }
.var { border: 1px solid #f0dbe4; border-radius: 3mm; padding: 3mm 4mm 1.5mm; margin-bottom: 4mm; background: #fff; break-inside: avoid; }
.var .cab { display: flex; align-items: center; gap: 2.5mm; }
.var h3 { margin: 0; font-size: 11.5pt; color: #2a0820; }
.var .id { font: 900 8pt Montserrat; background: #2a0820; color: #ffd275; border-radius: 1.5mm; padding: .8mm 2mm; }
.var .alvo { font-size: 9pt; color: #8e1450; font-weight: 600; margin: 1.5mm 0 1.5mm; }
.var ol { margin-bottom: 1.5mm; }
.var .dica { font-size: 9.2pt; background: #fff6e0; border-radius: 2mm; padding: 1.8mm 2.6mm; margin-bottom: 2mm; }
.var .base { font-size: 7.6pt; color: #9a7486; }

/* plano */
.dia { break-before: page; }
.dia .topo { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #2a0820; padding-bottom: 2mm; margin-bottom: 3mm; }
.dia .dn { font: 900 30pt/0.9 Montserrat; color: #e91e63; }
.dia .dn small { display: block; font: 800 7pt Montserrat; letter-spacing: .25em; color: #9a7486; margin-bottom: 1mm; }
.dia .sem { text-align: right; font: 800 7.5pt Montserrat; letter-spacing: .2em; color: #8e1450; }
.dia .sem b { display: block; font-size: 12pt; letter-spacing: .02em; color: #2a0820; margin-top: .8mm; }
.dia h2 { font: 900 15pt Montserrat; margin: 0 0 1mm; }
.dia .foco { font-size: 9.4pt; color: #8e1450; font-weight: 600; margin-bottom: 3mm; }
.dia .etapa { font: 800 7.5pt Montserrat; letter-spacing: .18em; color: #9a7486; margin: 3mm 0 1.2mm; text-transform: uppercase; }
.dia table.tab { font-size: 9.2pt; }
.dia .chk { font-size: 10pt; letter-spacing: 1.5mm; color: #c99bb0; white-space: nowrap; }
.post { list-style: none; padding-left: 0; font-size: 9.4pt; } .post li { margin-bottom: .6mm; }
#b2 h3 { margin: 3.2mm 0 1.2mm; }
.acad table.tab { font-size: 8.8pt; }
.lembra { font-size: 8.9pt; color: #4a2340; padding-left: 4mm; margin: 0; }
.lembra li { margin-bottom: 1mm; }
.dia .nota { background: #fff6e0; border-radius: 2.5mm; padding: 3mm 3.6mm; font-size: 9.6pt; margin-top: 3mm; }
.dia .final { background: #fbeef3; border-radius: 2.5mm; padding: 2.6mm 3.4mm; font-size: 9.6pt; }
.dia .diario { margin-top: 4mm; font-size: 9pt; color: #6d4a5c; }
.dia .diario .l { border-bottom: 1px solid #e6c5d4; height: 8mm; }
.dia.descanso .grande { font: 900 13pt Montserrat; color: #8e1450; margin: 4mm 0 2mm; }

/* alimentação */
.prato { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto auto; gap: 2mm; margin: 2mm 0 4mm; break-inside: avoid; }
.prato div { border-radius: 3mm; padding: 3mm; font-size: 9.1pt; }
.prato b { display: block; font: 900 11pt Montserrat; margin-bottom: 1mm; }
.prato .p1 { grid-row: span 2; background: #e7f5e9; } .prato .p1 b { color: #1f7a35; }
.prato .p2 { background: #fbeef3; } .prato .p2 b { color: #8e1450; }
.prato .p3 { background: #fff2d6; } .prato .p3 b { color: #a86b00; }
.compras { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.compras div { background: #fff; border: 1px solid #f0dbe4; border-radius: 3mm; padding: 2.5mm 3mm; break-inside: avoid; }
.compras h4 { margin: 0 0 1.5mm; color: #8e1450; }
.compras ul { list-style: none; padding: 0; margin: 0; font-size: 9.1pt; }
.compras li::before { content: "\2610  "; color: #c99bb0; }
.receita { break-inside: avoid; border: 1px solid #f0dbe4; border-radius: 3mm; padding: 3mm 4mm 1.5mm; margin-bottom: 4mm; background: #fff; }
.receita h3 { margin: 0 0 1mm; color: #2a0820; }
.receita .meta { font-size: 7.8pt; color: #8e1450; font-weight: 700; margin-bottom: 2mm; }
.receita .meta span { margin-right: 3mm; }
.receita .cols { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 3mm; font-size: 9.1pt; }
.receita h4 { font-size: 7.6pt; letter-spacing: .14em; text-transform: uppercase; color: #9a7486; margin: 0 0 1mm; }
.receita .dica { font-size: 9pt; background: #fff6e0; border-radius: 2mm; padding: 1.6mm 2.4mm; margin: 1.5mm 0 2mm; }

/* faq e anexos */
.faq { break-inside: avoid; margin-bottom: 3mm; }
.faq b { display: block; font: 800 10.4pt Montserrat; color: #8e1450; margin-bottom: .8mm; }
.grade21 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.4mm; margin-top: 3mm; }
.grade21 div { border: 1.5px solid #e6c5d4; border-radius: 2.5mm; height: 21mm; padding: 1.8mm 2.2mm; font-size: 8pt; color: #6d4a5c; position: relative; background: #fff; }
.grade21 div b { font: 900 13pt Montserrat; color: #e91e63; display: block; }
.grade21 div.r { background: #fff6e0; border-color: #f0d79a; }
.grade21 div.r b { color: #a86b00; }
.grade21 div i { position: absolute; right: 2mm; bottom: 1.6mm; width: 4.5mm; height: 4.5mm; border: 1.5px solid #c99bb0; border-radius: 1mm; }
.lin td { height: 9mm; }
.final-msg { text-align: center; }
"""


def lista(itens, tag="ul", cls=""):
    c = f' class="{cls}"' if cls else ""
    return f"<{tag}{c}>" + "".join(f"<li>{i}</li>" for i in itens) + f"</{tag}>"


FULLS = []


def pagina_inteira(html_full, aid="", cap=""):
    """Reserva uma página no fluxo e guarda o HTML de página inteira para encaixar depois."""
    n = len(FULLS)
    FULLS.append(html_full)
    i = f' id="{aid}"' if aid else ""
    return f'<section class="ph"{i}><span class="mk">FULLPAGE{n:02d}</span><span class="cp">{cap}</span></section>'


def abertura(num, tag, titulo, texto, aid):
    return pagina_inteira(f"""<section class="full abertura">
<div class="num">{num}</div><div class="tag">{tag}</div><h2>{titulo}</h2>
<div class="barra"></div><p>{texto}</p></section>""", aid, titulo)


def capa_html(classe_extra=""):
    return f"""<section class="full capa {classe_extra}">
<div class="foto"></div>
<div class="topo">
  <div class="selo">MÉTODO ACS · 21 DIAS</div>
  <h1><span class="a">BUMBUM</span><span class="b">EMPINADO</span><span class="c">EM 21 DIAS</span></h1>
  <div class="linha"></div>
  <div class="sub">TREINO EM CASA · 20 MINUTOS</div>
</div>
<div class="rodape"><div class="m">ATIVAR · CONSTRUIR · ESCULPIR</div>
<div class="s">Plano dia a dia · 21 exercícios · Alimentação moçambicana</div></div>
</section>"""


def pag_exercicio(x):
    return f"""<section class="exo" id="ex-{x['id']}">
<div class="cab"><span class="id">{x['id']}</span><h2>{x['nome']}</h2></div>
<img src="IMGDIR/{x['foto']}" alt="{e(x['nome'])}">
<div class="alvo">🎯 {x['alvo']}</div>
<p class="mini">{x['porque']}</p>
<h4>Passo a passo</h4>{lista(x['passos'], 'ol', 'mini')}
<p class="mini"><b>Respiração:</b> {x['respira']}<br><b>Onde deves sentir:</b> {x['sente']}</p>
<div class="duo">
 <div><b>Erros comuns</b>{'<br>'.join('• ' + i for i in x['erros'])}</div>
 <div><b>Mais fácil</b>{x['facil']}<br><br><b>Mais difícil</b>{x['dificil']}</div>
</div></section>"""


def bloco_variacao(v):
    base = f'<div class="base">Variação de: {nome(v["base"])} ({v["base"]})</div>' if v["base"] else ""
    return f"""<div class="var" id="ex-{v['id']}"><div class="cab"><span class="id">{v['id']}</span><h3>{v['nome']}</h3></div>
<div class="alvo">🎯 {v['alvo']}</div>{lista(v['passos'], 'ol')}
<div class="dica">💡 {v['dica']}</div>{base}</div>"""


def tabela_exercicios(ex):
    linhas = "".join(
        f"<tr><td class='n'>{i}</td><td>{nome(i)}</td><td>{s}</td><td>{r}</td><td>{d}</td>"
        f"<td class='chk'>{'☐' * s}</td></tr>" for i, s, r, d in ex)
    return ("<table class='tab'><tr><th></th><th>Exercício</th><th>Séries</th><th>Repetições</th>"
            "<th>Descanso</th><th>Feito</th></tr>" + linhas + "</table>")


def tabela_circuito(c):
    linhas = "".join(f"<tr><td class='n'>{i}</td><td>{nome(i)}</td><td>{r}</td></tr>" for i, r in c["ex"])
    voltas = "".join("☐" for _ in range(c["voltas"]))
    return (f"<p><b>Circuito: {c['voltas']} voltas.</b> Descanso: {c['descanso']}. "
            f"<span class='chk'>{voltas}</span></p>"
            "<table class='tab'><tr><th></th><th>Exercício (seguidos, sem descanso)</th><th>Repetições</th></tr>"
            + linhas + "</table>")


def lembrete(i):
    x = TODOS[i]
    if "erros" in x:
        return "Evita: " + x["erros"][0][0].lower() + x["erros"][0][1:]
    return x["dica"]


def semana_de(d):
    return SEMANAS[(d - 1) // 7]


def pag_dia(dia):
    s = semana_de(dia["d"])
    topo = f"""<div class="topo"><div class="dn"><small>DIA</small>{dia['d']:02d}</div>
<div class="sem">SEMANA {s['n']}<b>{s['nome']}</b></div></div>"""
    if dia["tipo"] in ("ativo",) or (dia["tipo"] == "checkpoint" and not dia["ex"]):
        extra = ""
        if dia["tipo"] == "ativo":
            extra = ("<div class='etapa'>Alongamentos (10 min)</div><table class='tab'>"
                     + "".join(f"<tr><td>{a}</td><td class='n'>{b}</td></tr>" for a, b in ALONGAMENTO)
                     + "</table><p class='chk'>☐ Caminhada &nbsp; ☐ Alongamentos &nbsp; ☐ 8 copos de água</p>")
        else:
            extra = ("<div class='etapa'>Checklist do balanço</div>"
                     "<p class='chk'>☐ Fotos (frente, lado, costas)</p><p class='chk'>☐ Medidas na ficha (Anexo 1)</p>"
                     "<p class='chk'>☐ Peso da mochila anotado</p><p class='chk'>☐ Descanso total</p>")
        return f"""<section class="dia descanso">{topo}<h2>{dia['titulo']}</h2>
<div class="foco">{dia['foco']}</div><div class="nota">{dia['nota']}</div>{extra}
<div class="diario"><b>Como me sinto hoje:</b><div class="l"></div><div class="l"></div><div class="l"></div></div></section>"""
    corpo = "<div class='etapa'>1 · Aquecimento (5 min)</div><p class='mini'>Sequência de aquecimento da página de Aquecimento. <span class='chk'>☐</span></p>"
    corpo += "<div class='etapa'>2 · Treino</div>"
    corpo += tabela_circuito(dia["circuito"]) if "circuito" in dia else tabela_exercicios(dia["ex"])
    if dia["final"]:
        corpo += f"<div class='etapa'>3 · Finalizador</div><div class='final'>🔥 {dia['final']}</div>"
    corpo += "<div class='etapa'>4 · Alongar (3 min)</div><p class='mini'>Joelho ao peito, figura 4 e posição da criança. <span class='chk'>☐</span></p>"
    ids = [x[0] for x in dia.get("ex", [])] + [x[0] for x in dia.get("circuito", {}).get("ex", [])]
    lembra = "".join(f"<li><b>{i}</b> · {lembrete(i)}</li>" for i in ids)
    return f"""<section class="dia">{topo}<h2>{dia['titulo']}</h2><div class="foco">Foco: {dia['foco']}</div>
{corpo}<div class="nota">💬 {dia['nota']}</div>
<div class="etapa">Lembretes de técnica</div><ul class="lembra">{lembra}</ul>
<div class="diario"><b>Peso usado / como me senti:</b><div class="l"></div><div class="l"></div></div></section>"""


def exs_semana(n):
    antes = set()
    for d in DIAS[: (n - 1) * 7]:
        antes.update(x[0] for x in d.get("ex", []))
        antes.update(x[0] for x in d.get("circuito", {}).get("ex", []))
    vistos = []
    for d in DIAS[(n - 1) * 7: n * 7]:
        ids = [x[0] for x in d.get("ex", [])] + [x[0] for x in d.get("circuito", {}).get("ex", [])]
        for i in ids:
            if i not in vistos and i not in antes:
                vistos.append(i)
    return [(f"<b>{i}</b>", nome(i), f'<span class="pgref">@@ex-{i}@@</span>') for i in vistos]


def novos_semana(n):
    linhas = exs_semana(n)
    if not linhas:
        return "<div class='caixa ouro'><b>Nesta semana não há exercícios novos.</b> Já conheces todos: concentra-te na qualidade de cada repetição.</div>"
    return ("<h3>Exercícios novos desta semana</h3><p class='mini'>Antes de começares, lê a página de cada um e pratica 2 ou 3 repetições devagar.</p>"
            + tabela_simples(["Código", "Exercício", "Página"], linhas))


def tabela_simples(cab, linhas):
    h = "".join(f"<th>{c}</th>" for c in cab)
    corpo = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in l) + "</tr>" for l in linhas)
    return f"<table class='tab'><tr>{h}</tr>{corpo}</table>"


def construir():
    P = []
    # Capa
    FULLS.clear()
    P.append(pagina_inteira(capa_html()))
    # Ficha técnica / aviso
    P.append(f"""<section><h2 class="cap">Antes de começar</h2>{T.AVISO_SAUDE}
<div class="caixa" style="margin-top:6mm"><b>{TITULO}</b><br>{SUB}<br>
© 2026 · Todos os direitos reservados. Este e-book é de uso pessoal. Não é permitido copiar, revender ou partilhar, total ou parcialmente, sem autorização.</div></section>""")
    # Boas-vindas
    P.append(f"""<section class="pb"><p class="eyebrow">Carta para ti</p><h2 class="cap">Bem-vinda</h2>{T.BOAS_VINDAS}</section>""")

    capitulos = [
        ("c1", "01", "Porque é que o teu bumbum não cresce"),
        ("c2", "02", "Conhece o teu glúteo"),
        ("c3", "03", "O Método ACS"),
        ("c4", "04", "Dia 0: preparar tudo"),
        ("c5", "05", "Aquecimento e alongamento"),
        ("c6", "06", "Os 5 exercícios principais"),
        ("c7", "07", "As 16 variações"),
        ("c8", "08", "O plano de 21 dias"),
        ("c9", "09", "Como progredir sem aparelhos"),
        ("c10", "10", "Versão academia"),
        ("c11", "11", "Alimentação moçambicana para dar forma"),
        ("c12", "12", "10 receitas para o bumbum"),
        ("c13", "13", "Descanso, sono e o teu ciclo"),
        ("c14", "14", "Casos especiais"),
        ("c15", "15", "E depois dos 21 dias?"),
        ("c16", "16", "Perguntas frequentes"),
        ("b1", "B1", "Bónus: Rotina de 10 minutos"),
        ("b2", "B2", "Bónus: Checklist de postura"),
        ("a1", "A1", "Anexo: Ficha de medidas"),
        ("a2", "A2", "Anexo: Checklist de 21 dias"),
        ("a3", "A3", "Anexo: Registo de cargas"),
    ]
    idx = "".join(f'<li><span class="k">{k}</span><span class="t">{t}</span>'
                  f'<span class="pg">@@{a}@@</span></li>' for a, k, t in capitulos)
    P.append(f'<section class="pb"><p class="eyebrow">Índice</p><h2 class="cap">O que vais encontrar</h2><ul class="indice">{idx}</ul></section>')

    # Cap 1
    P.append(abertura("01", "O PROBLEMA", "Porque é que o teu bumbum não cresce",
                      "Sete razões que travam os resultados, e como este plano resolve cada uma.", "c1"))
    P.append(f"<section>{T.CAP_PORQUE}</section>")
    # Cap 2
    P.append(abertura("02", "ANATOMIA SIMPLES", "Conhece o teu glúteo",
                      "Três músculos, três funções. Quando sabes o que estás a treinar, treinas melhor.", "c2"))
    P.append(f"<section>{T.CAP_ANATOMIA}</section>")
    # Cap 3
    P.append(abertura("03", "O MÉTODO", "O Método ACS",
                      "Ativar, Construir, Esculpir. Três semanas, cada uma com uma missão.", "c3"))
    P.append(f"<section>{T.CAP_METODO}</section>")
    # Cap 4
    P.append(abertura("04", "PREPARAÇÃO", "Dia 0: preparar tudo",
                      "Material, fotos, medidas e o teste de força que vais repetir no dia 21.", "c4"))
    P.append(f"<section>{T.CAP_ANTES}</section>")
    # Cap 5
    P.append(abertura("05", "TODOS OS DIAS", "Aquecimento e alongamento",
                      "5 minutos antes, 3 minutos depois. Protegem as articulações e ligam o glúteo.", "c5"))
    aq = "".join(f"<tr><td class='n'>{i+1}</td><td>{a}</td><td>{b}</td></tr>" for i, (a, b) in enumerate(AQUECIMENTO))
    al = "".join(f"<tr><td class='n'>{i+1}</td><td>{a}</td><td>{b}</td></tr>" for i, (a, b) in enumerate(ALONGAMENTO))
    P.append(f"""<section><h3>Aquecimento de 5 minutos</h3><p>Faz esta sequência antes de <b>todos</b> os treinos, sem pausas entre exercícios. Aquece os músculos, lubrifica as articulações e acorda o glúteo.</p>
<table class="tab"><tr><th></th><th>Exercício</th><th>Duração</th></tr>{aq}</table>
<div class="caixa">Se estiver frio, acordaste há pouco ou tens mais de 40 anos, repete a sequência duas vezes.</div>
<h3>Alongamentos finais</h3><p>No fim de cada treino escolhe pelo menos 3. Nos dias de descanso ativo faz todos, duas vezes. Respira fundo e nunca forces até doer.</p>
<table class="tab"><tr><th></th><th>Alongamento</th><th>Tempo</th></tr>{al}</table>
<h3>Porque é que a frente da anca importa</h3><p>Muitas horas sentada encurtam os músculos da frente da anca. Quando estão encurtados, puxam a bacia e “desligam” o glúteo. O afundo baixo com a anca à frente é o alongamento mais importante para quem passa o dia sentada: não o saltes.</p></section>""")
    # Cap 6
    P.append(abertura("06", "A BASE", "Os 5 exercícios principais",
                      "Aprende-os bem. Todas as variações e todos os dias do plano partem daqui.", "c6"))
    for x in PRINCIPAIS:
        P.append(pag_exercicio(x))
    # Cap 7
    P.append(abertura("07", "MAIS 16 MOVIMENTOS", "As 16 variações",
                      "Variações para trabalhar o glúteo de todos os ângulos e para continuares a evoluir.", "c7"))
    P.append("<section>" + "".join(bloco_variacao(v) for v in VARIACOES) + "</section>")
    # Cap 8
    P.append(abertura("08", "DIA A DIA", "O plano de 21 dias",
                      "Abre a página do dia, faz o que está escrito e marca os quadrados. Só isto.", "c8"))
    resumo = "".join(f"<tr><td class='n'>{d['d']}</td><td>{semana_de(d['d'])['nome'].title()}</td><td>{d['titulo']}</td><td>{d['foco']}</td></tr>" for d in DIAS)
    P.append(f"""<section><h3>Como funciona</h3><ul><li>Cada treino tem 4 partes: aquecimento (5 min), treino (10 a 13 min), finalizador (1 a 2 min) e alongamento (3 min). No total, cerca de 20 minutos.</li>
<li>Os quadrados ☐ são para marcares cada série feita. Podes imprimir as páginas ou marcar mentalmente.</li>
<li>Os códigos (E1, V4…) correspondem aos exercícios dos capítulos 6 e 7. Se tiveres dúvidas na técnica, volta lá.</li>
<li>Os dias 4, 11 e 18 são de descanso ativo. Os dias 7 e 14 são de descanso total e medição.</li></ul>
<h3>Visão geral</h3><table class="tab"><tr><th>Dia</th><th>Fase</th><th>Treino</th><th>Foco</th></tr>{resumo}</table></section>""")
    for s in SEMANAS:
        P.append(f"""<section class="pb"><p class="eyebrow">Semana {s['n']}</p><h2 class="cap">{s['nome']}</h2>
<p class="lead">{s['objetivo']}</p><h3>Regras desta semana</h3>{lista(s['regras'])}
{novos_semana(s['n'])}
<h3>O que esperar</h3><p>{s['esperar']}</p></section>""")
        for d in DIAS[(s['n'] - 1) * 7: s['n'] * 7]:
            P.append(pag_dia(d))
    # Cap 9
    P.append(abertura("09", "SOBRECARGA PROGRESSIVA", "Como progredir sem aparelhos",
                      "O segredo para o bumbum continuar a crescer quando o treino fica fácil.", "c9"))
    P.append(f"<section>{T.CAP_PROGRESSAO}</section>")
    # Cap 10
    P.append(abertura("10", "PARA QUEM VAI AO GINÁSIO", "Versão academia",
                      "O mesmo plano, com máquinas e pesos. Tabela de equivalências exercício a exercício.", "c10"))
    tab = tabela_simples(["Em casa", "No ginásio"], T.ACADEMIA_TABELA)
    P.append("<section class='acad'>" + T.CAP_ACADEMIA.replace("{tabela}", tab) + "</section>")
    # Cap 11
    P.append(abertura("11", "COMIDA DE VERDADE", "Alimentação moçambicana para dar forma",
                      "Proteína com o que já tens em casa: ovo, feijão, peixe, frango, amendoim, matapa.", "c11"))
    prot = tabela_simples(["Alimento", "Porção", "Proteína"], T.PROTEINA_TABELA)
    dia = tabela_simples(["Refeição", "O que comer", "Proteína"], T.DIA_EXEMPLO)
    compras = "".join(f"<div><h4>{k}</h4>{lista(v)}</div>" for k, v in T.LISTA_COMPRAS.items())
    P.append(f"""<section>{T.CAP_ALIMENTACAO}
<h3 class="pb">Tabela de proteína</h3><p>Valores aproximados por porção. Usa esta tabela para somar a proteína do teu dia.</p>{prot}
<h3>Um dia de exemplo (mulher de 60 kg)</h3>{dia}<p><b>Total: cerca de 116 g de proteína.</b> Ajusta as porções ao teu peso e ao teu apetite.</p>
<h3>Lista de compras económica para a semana</h3><div class="compras">{compras}</div>
<h3>O que evitar no dia a dia</h3>{lista(['Refrigerantes e sumos de pacote: muito açúcar e nenhuma proteína.', 'Fritos todos os dias (batata frita, bolinhos, badjias): guarda para ocasiões especiais.', 'Saltar o pequeno-almoço e chegar ao jantar esfomeada.', 'Dietas de fome ou chás “milagrosos”: tiram músculo e o bumbum fica mais vazio.', 'Álcool em excesso: atrasa a recuperação muscular.'])}</section>""")
    # Cap 12
    P.append(abertura("12", "NA COZINHA", "10 receitas para o bumbum",
                      "Simples, baratas e cheias de proteína. Com ingredientes que encontras no mercado.", "c12"))
    rec = ""
    for r in T.RECEITAS:
        rec += f"""<div class="receita"><h3>{r['nome']}</h3>
<div class="meta"><span>⏱ {r['tempo']}</span><span>🍽 {r['porcoes']} porção(ões)</span><span>💪 {r['prot']}</span></div>
<div class="cols"><div><h4>Ingredientes</h4>{lista(r['ing'])}</div><div><h4>Preparação</h4>{lista(r['prep'], 'ol')}</div></div>
<div class="dica">💡 {r['dica']}</div></div>"""
    P.append(f"<section>{rec}</section>")
    # Cap 13-15
    P.append(abertura("13", "RECUPERAÇÃO", "Descanso, sono e o teu ciclo",
                      "O músculo cresce quando descansas. Aprende a recuperar como uma atleta.", "c13"))
    P.append(f"<section>{T.CAP_DESCANSO}</section>")
    P.append(abertura("14", "ADAPTAÇÕES", "Casos especiais",
                      "Mais de 40, pós-parto, joelhos, lombar, excesso de peso: como adaptar o plano.", "c14"))
    P.append(f"<section>{T.CAP_ESPECIAIS}</section>")
    P.append(abertura("15", "CONTINUAR", "E depois dos 21 dias?",
                      "O plano das próximas 4 semanas para continuares a evoluir, e como manter.", "c15"))
    fa = tabela_simples(["Treino A", "Séries x repetições"], [(f"{i} · {nome(i)}", r) for i, r in T.FASE2["A"]])
    fb = tabela_simples(["Treino B", "Séries x repetições"], [(f"{i} · {nome(i)}", r) for i, r in T.FASE2["B"]])
    P.append(f"<section>{T.CAP_DEPOIS}{fa}{fb}<p>Começa sempre com o aquecimento de 5 minutos e acaba com os alongamentos.</p>{T.CAP_DEPOIS_2}</section>")
    # FAQ
    P.append(abertura("16", "DÚVIDAS", "Perguntas frequentes",
                      "As perguntas que mais recebemos, respondidas sem rodeios.", "c16"))
    P.append("<section>" + "".join(f"<div class='faq'><b>{q}</b>{r}</div>" for q, r in T.FAQ) + "</section>")
    # Bónus 1
    r10 = "".join(f"<tr><td class='n'>{i}</td><td>{nome(i)}</td><td>{t}</td></tr>" for i, t in ROTINA_10)
    P.append(f"""<section class="pb" id="b1"><p class="eyebrow">Bónus 1</p><h2 class="cap">Rotina de 10 minutos</h2>
<p class="lead">Para os dias corridos, em que não tens 20 minutos. Melhor 10 minutos do que nada: mantém o glúteo ativo e o hábito vivo.</p>
<h3>Como fazer</h3><ul><li>1 minuto de marcha no lugar para aquecer.</li><li>Faz os 5 exercícios seguidos, cada um pelo tempo indicado, sem descanso.</li><li>Descansa 60 segundos e repete tudo mais uma vez (2 voltas).</li></ul>
<table class="tab"><tr><th></th><th>Exercício</th><th>Tempo</th></tr>{r10}</table>
<h3>Quando usar</h3><ul><li>Em dias de trabalho muito longos ou de viagem.</li><li>Em dias de menstruação com pouca energia.</li><li>Como extra nos dias de descanso ativo, se te sentires bem.</li><li>Depois dos 21 dias, nas semanas em que a vida aperta.</li></ul>
<div class="caixa ouro">Não substituas mais de 2 treinos por semana por esta rotina durante os 21 dias: o plano completo é o que traz o resultado.</div></section>""")
    # Bónus 2
    post = "".join(f"<h3>{k}</h3>" + lista(["☐ " + i for i in v], "ul", "post") for k, v in T.POSTURA.items())
    P.append(f"""<section class="pb" id="b2"><p class="eyebrow">Bónus 2</p><h2 class="cap">Checklist de postura</h2>
<p class="lead">Postura certa é o que separa um treino que constrói bumbum de um treino que dá dor nas costas. Revê esta lista antes de cada semana.</p>{post}</section>""")
    # Anexo 1
    med = "".join(f"<tr class='lin'><td><b>{m}</b></td><td></td><td></td><td></td><td></td></tr>"
                  for m in ["Peso (kg)", "Cintura (cm)", "Anca / bumbum (cm)", "Coxa direita (cm)", "Coxa esquerda (cm)", "Fotos tiradas", "Pontes em 60 s"])
    P.append(f"""<section class="pb" id="a1"><p class="eyebrow">Anexo 1</p><h2 class="cap">Ficha de medidas</h2>
<p>Mede sempre de manhã, antes de comer, no mesmo sítio do corpo. Vê as instruções no capítulo 4.</p>
<table class="tab"><tr><th></th><th>Dia 0</th><th>Dia 7</th><th>Dia 14</th><th>Dia 21</th></tr>{med}</table>
<h3>Como interpretar</h3><ul><li><b>Anca sobe e cintura desce:</b> excelente. Estás a ganhar músculo no bumbum e a perder gordura na barriga.</li>
<li><b>Anca igual, mas mais firme e as calças assentam melhor:</b> está a funcionar. O músculo está a substituir gordura.</li>
<li><b>Peso sobe um pouco:</b> pode ser músculo e água no músculo. Olha para a fita e para as fotos, não só para a balança.</li>
<li><b>Nada muda em 21 dias:</b> revê a proteína, o sono e a regra das 2 repetições, e continua com a Fase 2.</li></ul>
</section>""")
    # Anexo 2
    caixas = ""
    for d in DIAS:
        r = d["tipo"] != "treino"
        lab = "Descanso ativo" if d["tipo"] == "ativo" else ("Medir + descansar" if d["tipo"] == "checkpoint" and d["d"] != 21 else ("Vitória!" if d["d"] == 21 else d["titulo"]))
        caixas += f"<div class='{'r' if r else ''}'><b>{d['d']}</b>{lab}<i></i></div>"
    P.append(f"""<section class="pb" id="a2"><p class="eyebrow">Anexo 2 · para imprimir</p><h2 class="cap">Checklist de 21 dias</h2>
<p>Imprime esta página e cola-a no frigorífico ou no espelho. Marca cada dia cumprido. Ver a grelha a encher é a melhor motivação.</p>
<div class="grade21">{caixas}</div>
<p style="margin-top:4mm"><b>Comecei no dia:</b> ____ / ____ / ________ &nbsp;&nbsp; <b>Terminei no dia:</b> ____ / ____ / ________</p></section>""")
    # Anexo 3
    reg = "".join(f"<tr class='lin'><td><b>{x}</b></td><td></td><td></td><td></td></tr>" for x in ["Hip thrust (V4)", "Agachamento sumô (E4)", "Afundo búlgaro (V13)", "Peso morto romeno (V15)", "Good morning (V16)", "Ponte unilateral (V2)"])
    P.append(f"""<section class="pb" id="a3"><p class="eyebrow">Anexo 3</p><h2 class="cap">Registo de cargas</h2>
<p>Anota o peso (kg) e as repetições da melhor série de cada semana. Ex.: “6 kg × 12”.</p>
<table class="tab"><tr><th>Exercício</th><th>Semana 1</th><th>Semana 2</th><th>Semana 3</th></tr>{reg}</table>
<h3>Fase 2 (semanas 4 a 7)</h3>
<table class="tab"><tr><th>Exercício</th><th>Sem. 4</th><th>Sem. 5</th><th>Sem. 6</th><th>Sem. 7</th></tr>
{''.join(f"<tr class='lin'><td><b>{x}</b></td><td></td><td></td><td></td><td></td></tr>" for x in ['Hip thrust (V4)', 'Agachamento sumô (E4)', 'Afundo búlgaro (V13)', 'Peso morto romeno (V15)'])}</table></section>""")
    # Mensagem final
    P.append(f"""<section class="pb final-msg"><p class="eyebrow" style="margin-top:20mm">Uma última coisa</p><h2 class="cap">Tu consegues.</h2>
<p class="lead">O bumbum que queres não vem de um treino perfeito. Vem de 21 treinos razoáveis, feitos um a seguir ao outro.</p>
<p>Haverá dias em que não te apetece. Faz a Rotina de 10 Minutos. Haverá dias em que achas que não está a mudar nada. Olha para as fotos do dia 0. Haverá dias em que vais querer desistir. Lembra-te porque começaste.</p>
<p>Quando terminares, tira a foto do dia 21 ao lado da foto do dia 0. Esse momento é teu.</p>
<div class="caixa ouro" style="margin-top:8mm">{WHATSAPP_TXT}<br>Manda-nos a tua foto do antes e depois: adoramos ver os vossos resultados.</div>
<p style="margin-top:10mm;font:900 13pt Montserrat;color:#8e1450">Bumbum Empinado em 21 Dias</p><p style="color:#9a7486">Ativar · Construir · Esculpir</p></section>""")

    corpo = "\n".join(P).replace("IMGDIR", IMG)
    corpo = re.sub(r'(<(?:section|div)[^>]*\sid="([^"]+)"[^>]*>)', r'\1<span class="mk">ANCHOR[\2]</span>', corpo)
    return f"""<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><title>{TITULO}</title>
<style>{CSS.replace('IMGDIR', IMG)}</style></head><body>{corpo}</body></html>"""


def paginas_inteiras():
    css = CSS.replace("IMGDIR", IMG) + "@page{size:148mm 210mm;margin:0;@bottom-center{content:none}@top-right{content:none}} body{background:#190311}"
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}</style></head>
<body style="margin:0">{''.join(FULLS)}</body></html>""".replace("IMGDIR", IMG)


def capa_avulsa():
    """Capa sozinha em 1600x2272 (proporção A5), para anúncios, Hotmart, WhatsApp."""
    css = CSS.replace("IMGDIR", IMG) + "@page{size:148mm 210mm;margin:0} body{background:#190311}"
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}</style></head>
<body style="margin:0">{capa_html()}</body></html>""".replace("IMGDIR", IMG)


RENDER_JS = r"""
const { chromium } = require('playwright');
(async () => {
  const [ebook, capa, pdf, png, fulls, fullpdf] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + ebook, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
  const f = await b.newPage();
  await f.goto('file://' + fulls, { waitUntil: 'networkidle' });
  await f.evaluate(() => document.fonts.ready);
  await f.pdf({ path: fullpdf, preferCSSPageSize: true, printBackground: true });
  // capa em PNG: A5 a 1600 px de largura
  const c = await b.newPage({ viewport: { width: 559, height: 794 }, deviceScaleFactor: 1600 / 559 });
  await c.goto('file://' + capa, { waitUntil: 'networkidle' });
  await c.evaluate(() => document.fonts.ready);
  await c.screenshot({ path: png, clip: { x: 0, y: 0, width: 559, height: 794 } });
  await b.close();
})();
"""


def encaixar(base_pdf, full_pdf, destino):
    """Troca cada página reservada (marcador FULLPAGEnn) pela página inteira correspondente."""
    import re
    from pypdf import PdfReader, PdfWriter
    base, inteiras = PdfReader(base_pdf), PdfReader(full_pdf)
    w = PdfWriter()
    usadas = 0
    for pg in base.pages:
        m = re.search(r"FULLPAGE(\d\d)", pg.extract_text() or "")
        if m:
            w.add_page(inteiras.pages[int(m.group(1))])
            usadas += 1
        else:
            w.add_page(pg)
    assert usadas == len(inteiras.pages), (usadas, len(inteiras.pages))
    w.add_metadata({"/Title": TITULO, "/Subject": SUB})
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    with open(destino, "wb") as f:
        w.write(f)


def main():
    os.makedirs(SAIDA, exist_ok=True)
    ebook_html = os.path.join(SAIDA, "ebook.html")
    capa_html_p = os.path.join(SAIDA, "capa.html")
    doc = construir()
    with open(ebook_html, "w", encoding="utf-8") as f:
        f.write(doc)
    with open(capa_html_p, "w", encoding="utf-8") as f:
        f.write(capa_avulsa())
    fulls_html = os.path.join(SAIDA, "paginas-inteiras.html")
    with open(fulls_html, "w", encoding="utf-8") as f:
        f.write(paginas_inteiras())
    js = os.path.join(SAIDA, "_render.cjs")
    with open(js, "w") as f:
        f.write(RENDER_JS)
    pdf = os.path.join(SAIDA, "Bumbum-Empinado-21-Dias.pdf")
    png = os.path.join(SAIDA, "capa.png")
    base_pdf = os.path.join(SAIDA, "_base.pdf")
    full_pdf = os.path.join(SAIDA, "_inteiras.pdf")
    subprocess.run(["node", js, ebook_html, capa_html_p, base_pdf, png, fulls_html, full_pdf], check=True)
    # 2.ª passagem: escreve os números de página do índice e das referências
    from pypdf import PdfReader
    paginas = {}
    for n, pg in enumerate(PdfReader(base_pdf).pages, start=1):
        for a in re.findall(r"ANCHOR\[([^\]]+)\]", (pg.extract_text() or "").replace("\n", "")):
            paginas.setdefault(a, n)
    falta = sorted(set(re.findall(r"@@([^@]+)@@", doc)) - set(paginas))
    assert not falta, f"âncoras sem página: {falta}"
    doc = re.sub(r"@@([^@]+)@@", lambda m: str(paginas[m.group(1)]), doc)
    with open(ebook_html, "w", encoding="utf-8") as f:
        f.write(doc)
    subprocess.run(["node", js, ebook_html, capa_html_p, base_pdf, png, fulls_html, full_pdf], check=True)
    encaixar(base_pdf, full_pdf, pdf)
    for t in (base_pdf, full_pdf):
        os.remove(t)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", png, "-q:v", "2", os.path.join(SAIDA, "capa.jpg")], check=True)
    os.remove(js)
    print("OK:", pdf)


if __name__ == "__main__":
    main()
