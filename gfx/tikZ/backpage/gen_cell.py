"""Cellule de Saint Jerome dans son etude (A. Durer, 1514), pendant du polyedre
de Melencolia I. Construction perspective par le plan (methode d'Alberti/Durer) :
en bas le plan de la piece et la trace du tableau, au milieu l'oeil, en haut
l'image ; rayons visuels et lignes de rappel relient les trois. Ecrit
cell_construction.tex (coordonnees en mm, origine au pied du tableau en plan).

Repere de la scene : x vers la droite, y en profondeur (y = 0 : plan du
tableau, face ouverte de la piece), z vers le haut ; unite ~ 1 m."""
import numpy as np

S = 15.0                      # mm par unite
W, D, H = 4.0, 3.0, 3.0       # largeur, profondeur, hauteur de la piece
EYE = np.array([2.8, -3.0, 1.35])   # oeil a droite du centre : fuite decentree
GAP = 12.0                    # mm entre l'oeil (en plan) et le sol de l'image
d = -EYE[1]
img_oy = d * S + GAP          # ordonnee (mm) du sol de l'image, z = 0, y = 0


def proj(p):
    """point 3D -> image (mm) ; projection centrale sur y = 0"""
    x, y, z = p
    t = d / (y + d)
    return (S * (EYE[0] + (x - EYE[0]) * t), img_oy + S * (EYE[2] + (z - EYE[2]) * t))


def plan(p):
    """point 3D -> plan (mm) : la profondeur descend sur la feuille"""
    return (S * p[0], -S * p[1])


def seg(style, a, b, f=proj):
    (x1, y1), (x2, y2) = f(a), f(b)
    return f"\\draw[{style}] ({x1:.2f},{y1:.2f}) -- ({x2:.2f},{y2:.2f});"


def poly(style, pts, f=proj, close=True):
    s = " -- ".join(f"({f(p)[0]:.2f},{f(p)[1]:.2f})" for p in pts)
    return f"\\draw[{style}] {s}{' -- cycle' if close else ''};"


def box(x0, x1, y0, y1, z0, z1):
    return [np.array(v, float) for v in
            [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
             (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]]


L = ["% genere par gen_cell.py"]
C = []

# ---------------------------------------------------------------- image
L.append("% image")
P = lambda x, y, z: np.array([x, y, z], float)
# piece : cadre avant, mur du fond, aretes fuyantes
L.append(poly("k", [P(0, D, 0), P(W, D, 0), P(W, D, H), P(0, D, H)]))
for x, z in ((0, 0), (W, 0), (0, H), (W, H)):
    L.append(seg("k", P(x, 0, z), P(x, D, z)))
L.append(poly("s", [P(0, 0, 0), P(W, 0, 0), P(W, 0, H), P(0, 0, H)]))
# solives du plafond, qui filent vers le point de fuite
for x in np.arange(0.5, W, 0.5):
    L.append(seg("s", P(x, 0, H), P(x, D, H)))
# fenetre dans le mur gauche (x = 0) : croisee a meneaux
wy0, wy1, wz0, wz1 = 0.5, 2.5, 1.05, 2.55
L.append(poly("k", [P(0, wy0, wz0), P(0, wy1, wz0), P(0, wy1, wz1), P(0, wy0, wz1)]))
for y in np.linspace(wy0, wy1, 4)[1:-1]:
    L.append(seg("s", P(0, y, wz0), P(0, y, wz1)))
L.append(seg("s", P(0, wy0, 1.75), P(0, wy1, 1.75)))
# porte au fond a gauche
L.append(poly("s", [P(0.35, D, 0), P(0.35, D, 2.0), P(1.05, D, 2.0), P(1.05, D, 0)], close=False))
# banc le long du mur gauche
bench = box(0, 0.45, 0.4, 2.6, 0, 0.45)
L.append(poly("s", [bench[1], bench[2], bench[6], bench[5]]))
L.append(poly("s", [bench[4], bench[5], bench[6], bench[7]]))
# table : plateau, chant, pieds visibles
tx0, tx1, ty0, ty1, tz = 1.3, 3.2, 1.0, 2.1, 1.0
top = box(tx0, tx1, ty0, ty1, tz - .06, tz)
L.append(poly("k", [top[4], top[5], top[6], top[7]]))
L.append(poly("s", [top[0], top[1], top[5], top[4]]))
for x, y in ((tx0 + .15, ty0 + .15), (tx1 - .15, ty0 + .15)):
    L.append(seg("s", P(x, y, 0), P(x, y, tz - .06)))
for x, y in ((tx0 + .15, ty1 - .15), (tx1 - .15, ty1 - .15)):
    L.append(seg("hid", P(x, y, 0), P(x, y, tz - .06)))
# pupitre sur la table, ou le saint ecrit
lx0, lx1, ly0, ly1 = 2.1, 2.8, 1.55, 1.85
L.append(poly("k", [P(lx0, ly0, tz + .08), P(lx1, ly0, tz + .08), P(lx1, ly1, tz + .28), P(lx0, ly1, tz + .28)]))
L.append(poly("s", [P(lx1, ly0, tz), P(lx1, ly0, tz + .08), P(lx1, ly1, tz + .28), P(lx1, ly1, tz)], close=False))
L.append(seg("s", P(lx0, ly0, tz), P(lx1, ly0, tz)))
L.append(seg("s", P(lx0, ly0, tz), P(lx0, ly0, tz + .08)))
# horizon et point de fuite (rouge) : la ou Durer a mis la tete du saint
hx0, hy = proj(P(0, 0, EYE[2]))
hx1, _ = proj(P(W, 0, EYE[2]))
vx, vy = proj(P(EYE[0], 1e6, EYE[2]))
L.append(f"\\draw[red] ({hx0 - 6:.2f},{hy:.2f}) -- ({hx1 + 6:.2f},{hy:.2f});")
L.append(f"\\fill[ctaccent] ({vx:.2f},{vy:.2f}) circle (.8);")

# ---------------------------------------------------------------- plan
L.append("% plan")
L.append(poly("k", [P(0, 0, 0), P(0, wy0, 0)], f=plan, close=False))
L.append(poly("k", [P(0, wy1, 0), P(0, D, 0), P(W, D, 0), P(W, 0, 0)], f=plan, close=False))
L.append(seg("s", P(0, wy0, 0), P(0, wy1, 0), f=plan))           # vitrage
L.append(poly("s", [P(0, 0.4, 0), P(.45, 0.4, 0), P(.45, 2.6, 0), P(0, 2.6, 0)], f=plan, close=False))
L.append(poly("s", [P(tx0, ty0, 0), P(tx1, ty0, 0), P(tx1, ty1, 0), P(tx0, ty1, 0)], f=plan))
# trace du tableau (y = 0), facon ligne de terre
L.append(f"\\draw[lt] ({-S*.9:.2f},0) -- ({S*(W+.9):.2f},0);")
L.append(f"\\draw[lt] ({-S*.9:.2f},0) ++(0,-1.6) -- ++(0,1.6) -- ++(3,0);")
L.append(f"\\draw[lt] ({S*(W+.9):.2f},0) ++(0,-1.6) -- ++(0,1.6) -- ++(-3,0);")
# oeil en plan (il est devant le tableau, donc au-dessus de la trace)
ex, ey = S * EYE[0], S * d
L.append(f"\\draw[k] ({ex:.2f},{ey:.2f}) circle (1.1);")
L.append(f"\\fill[flink] ({ex:.2f},{ey:.2f}) circle (.35);")

# ---------------------------------------------------------------- construction
C.append("% rayons visuels (oeil -> plan) et lignes de rappel (trace -> image)")
keys = [(P(0, D, 0), [0, H]), (P(W, D, 0), [0, H]),
        (P(tx0, ty0, 0), [tz]), (P(tx1, ty0, 0), [tz]), (P(tx0, ty1, 0), [tz]), (P(tx1, ty1, 0), [tz])]
for p, zs in keys:
    px, py = plan(p)
    t = d / (p[1] + d)
    xt = S * (EYE[0] + (p[0] - EYE[0]) * t)          # passage sur la trace
    C.append(f"\\draw[rap] ({ex:.2f},{ey:.2f}) -- ({px:.2f},{py:.2f});")
    top_y = max(proj(P(p[0], p[1], z))[1] for z in zs)
    C.append(f"\\draw[rap] ({xt:.2f},0) -- ({xt:.2f},{top_y:.2f});")

C = ["% construction (dessous)"] + C   # tracee en premier, sous les objets
open("cell_construction.tex", "w").write("\n".join(L[:1] + C + L[1:]) + "\n")
print("image : sol a", round(img_oy, 1), "mm ; point de fuite", (round(vx, 1), round(vy, 1)))
