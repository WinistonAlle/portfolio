"""Papéis de parede das mesas Windows e Android (public/mesa/).
Desenho próprio, na paleta do site. Rodar: python3 scripts/papeis.py"""
import numpy as np
from PIL import Image
rng = np.random.default_rng(7)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255

def salvar(img, nome, tam, q=86):
    img = img + rng.normal(0, 0.004, img.shape[:2])[..., None]   # grão: evita faixas
    Image.fromarray((np.clip(img, 0, 1) * 255).astype('uint8')).resize(tam, Image.LANCZOS).save(f'public/mesa/{nome}', quality=q, method=6)

def windows():
    W, H = 2560, 1440
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    x, y = x / H, y / H
    fundo = sm(1.5, 0.1, np.hypot(x - 1.2, y - 0.62))[..., None]
    img = hexa('#040814') * (1 - fundo) + hexa('#0c2352') * fundo
    # folhas de luz que nascem do pé da tela e abrem em leque
    cx, cy = 1.30, 1.24
    dx, dy = x - cx, cy - y
    r, ang = np.hypot(dx, dy), np.arctan2(dx, dy)
    folhas = 11
    ordem = sorted(range(folhas), key=lambda i: -abs(i - (folhas - 1) / 2))
    for i in ordem:
        u = (i - (folhas - 1) / 2) / ((folhas - 1) / 2)
        eixo = u * 1.42 + 0.16 * np.sin(r * 3.0 + u * 2)      # cada folha se curva
        comp = 1.02 - 0.30 * abs(u) ** 1.5
        larg = 0.50 * np.clip(np.sin(np.pi * np.clip(r / comp, 0, 1) ** 0.8), 0, 1) ** 0.6
        d = (ang - eixo) * r                                   # distância ao eixo
        s = d / np.maximum(larg * 0.5, 1e-4)
        borda = (1 - np.abs(s)) * larg * 0.5
        masc = sm(0, 0.0022, borda)
        sombra = sm(-0.07, 0.03, borda) * 0.42 * sm(comp * 1.0, comp * 0.8, r)
        img = img * (1 - sombra[..., None])
        lado = np.clip((s * np.sign(u + 0.01) + 1) / 2, 0, 1)
        t = np.clip(0.10 + 0.95 * lado ** 1.7 * (0.35 + 0.65 * r / comp), 0, 1)[..., None]
        a, b, c = hexa('#071a4a'), hexa('#2563eb'), hexa('#a9ccff')
        cor = np.where(t < 0.6, a + (b - a) * t / 0.6, b + (c - b) * (t - 0.6) / 0.4)
        fio = (np.exp(-np.abs(borda) / 0.0035) * (0.25 + 0.75 * lado))[..., None]
        cor = cor + fio * 0.28
        alfa = (masc * 0.97)[..., None]
        img = img * (1 - alfa) + cor * alfa
    salvar(img, 'papel-windows.webp', (2560, 1440))

def android():
    W, H = 1080, 2340
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    x, y = x / W, y / W
    v = (y / (H / W))[..., None]
    img = hexa('#0a1636') * (1 - v) + hexa('#050a1a') * v
    # formas do Material: "flores" de borda ondulada, em tons da mesma cor
    for cx, cy, R, n, amp, rot, cor in [
        (0.98, 0.42, 0.62, 9, 0.055, 0.2, '#13296a'), (0.02, 1.52, 0.74, 7, 0.07, 0.5, '#17348a'),
        (0.86, 1.98, 0.60, 12, 0.04, 0.1, '#2456d6'), (0.30, 2.16, 0.34, 5, 0.10, 0.9, '#3d78ea')]:
        dx, dy = x - cx, y - cy
        r, a = np.hypot(dx, dy), np.arctan2(dy, dx)
        borda = R * (1 + amp * np.cos(n * a + rot)) - r
        img *= (1 - 0.22 * sm(-0.09, 0.02, borda))[..., None]
        m = sm(0, 0.003, borda)[..., None]
        luz = (0.86 + 0.22 * np.clip(-(dx + dy) / R, -1, 1))[..., None]
        img = img * (1 - m) + hexa(cor) * luz * m
    salvar(img, 'papel-android.webp', (1080, 2340), 84)

windows(); android()
