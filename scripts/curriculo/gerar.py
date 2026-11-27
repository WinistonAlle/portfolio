"""Gera public/Winiston-Alle-Curriculo.pdf (ReportLab, Helvetica do macOS
embutida, uma coluna, texto selecionável e links clicáveis).

As medidas (margens de 18 mm, tamanhos, espaçamentos, fio de 0,6) foram
tiradas do PDF original e conferidas ponto a ponto. Para atualizar:
edite conteudo.py e rode, da raiz do repositório:

    python3 -m venv /tmp/cv-venv && /tmp/cv-venv/bin/pip install reportlab
    cd scripts/curriculo && /tmp/cv-venv/bin/python gerar.py conteudo ../../public/Winiston-Alle-Curriculo.pdf

Depois, espelhe o texto em src/data/curriculo.ts (a dobra do Sobre mim) e
troque CURRICULO_ATUALIZADO.
"""
import importlib
import sys

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate

# A Helvetica do próprio macOS, embutida no PDF. Com a Helvetica "padrão" do
# PDF (não embutida) o marcador "•" sai como (cid:127) nos leitores de texto
# que os sistemas de RH usam; embutida, todo caractere tem mapa para Unicode.
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.fonts import addMapping

_TTC = '/System/Library/Fonts/Helvetica.ttc'
for _nome, _i in (('Helv', 0), ('Helv-Bold', 1), ('Helv-Oblique', 2), ('Helv-BoldOblique', 3)):
    pdfmetrics.registerFont(TTFont(_nome, _TTC, subfontIndex=_i))
addMapping('Helv', 0, 0, 'Helv')
addMapping('Helv', 1, 0, 'Helv-Bold')
addMapping('Helv', 0, 1, 'Helv-Oblique')
addMapping('Helv', 1, 1, 'Helv-BoldOblique')

AZUL = colors.Color(26 / 255, 77 / 255, 143 / 255)

S = {
    'nome': ParagraphStyle('nome', fontName='Helv-Bold', fontSize=20, leading=24, spaceAfter=2),
    'sub': ParagraphStyle('sub', fontName='Helv-Bold', fontSize=10.5, leading=13, spaceAfter=2),
    'contato': ParagraphStyle('contato', fontName='Helv', fontSize=9.3, leading=12),
    'secao': ParagraphStyle('secao', fontName='Helv-Bold', fontSize=11, leading=14, spaceBefore=9),
    'corpo': ParagraphStyle('corpo', fontName='Helv', fontSize=9.5, leading=12.4),
    'item': ParagraphStyle('item', fontName='Helv', fontSize=9.5, leading=12.4),
    'cargo': ParagraphStyle('cargo', fontName='Helv-Bold', fontSize=9.8, leading=12.6, spaceBefore=5),
    'data': ParagraphStyle('data', fontName='Helv-Oblique', fontSize=9.2, leading=12),
}


def link(texto, url=None):
    url = url or 'https://' + texto
    return f'<link href="{url}" color="#1a4d8f">{texto}</link>'


def regra():
    return HRFlowable(width='100%', thickness=0.6, color=colors.black, lineCap='round',
                      spaceBefore=2.0, spaceAfter=4)


# Marcador dentro da própria linha de texto, com recuo deslocado: o "•" e o
# item saem juntos na extração de texto (é o que robô de RH lê). O espaço
# depois do marcador é calculado para o texto começar a 12 pt, como no
# original, que desenhava o marcador à parte.
from reportlab.pdfbase.pdfmetrics import stringWidth

_GAP = 12 - stringWidth('\u2022', 'Helv', 9)
_W = stringWidth('\u00a0', 'Helv', 9.5)
# espaços no tamanho do texto (nenhum maior, senão a linha desce) e um menor
# para fechar a conta
_ESPACO = '\u00a0' * int(_GAP // _W) + f'<font size="{(_GAP % _W) / _W * 9.5:.3f}">\u00a0</font>'
S['item'] = ParagraphStyle('item', parent=S['item'], leftIndent=12, firstLineIndent=-12,
                           spaceBefore=1.5)


def lista(itens):
    return [Paragraph(f'<font size="9">\u2022</font>{_ESPACO}{t}', S['item'])
            for t in itens]


def junto(f):
    """Marca o bloco para ficar na mesma página que o seguinte."""
    f.keepWithNext = 1
    return f


def montar(mod):
    h = mod.HEADER
    fl = [Paragraph(h['nome'], S['nome']), Paragraph(h['titulo'], S['sub'])]
    fl += [Paragraph(linha, S['contato']) for linha in h['contatos']]
    for sec in mod.SECOES:
        # título da seção e o fio nunca ficam sozinhos no pé da página
        fl += [junto(Paragraph(sec['titulo'], S['secao'])), junto(regra())]
        if 'texto' in sec:
            fl.append(Paragraph(sec['texto'], S['corpo']))
        if 'itens' in sec:
            fl += lista(sec['itens'])
        for exp in sec.get('experiencias', []):
            # cargo, data e o primeiro item andam juntos
            fl += [junto(Paragraph(exp['cargo'], S['cargo'])), junto(Paragraph(exp['data'], S['data']))]
            fl += lista(exp['itens'])
    return fl


def gerar(nome_mod, saida):
    mod = importlib.import_module(nome_mod)
    doc = SimpleDocTemplate(
        saida, pagesize=A4,
        leftMargin=18 * mm, rightMargin=18 * mm, topMargin=15 * mm, bottomMargin=15 * mm,
        title=mod.META['title'], author=mod.META['author'], subject=mod.META['subject'],
        keywords=mod.META.get('keywords', ''), creator=mod.META.get('creator', ''),
        lang='pt-BR',
    )
    doc.build(montar(mod))


if __name__ == '__main__':
    sys.path.insert(0, '.')
    gerar(sys.argv[1], sys.argv[2])
