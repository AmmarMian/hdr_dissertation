"""Polyedre de Melencolia I (Durer, 1514) : rhomboedre (angle 72 deg) tronque
aux deux sommets de son axe. Calcule le solide, puis ecrit en tikz une epure
(elevation + plan, lignes de rappel) et une vue axonometrique."""
import itertools, math
import numpy as np

alpha = math.radians(72)
# trois vecteurs unitaires d'angles mutuels alpha, symetriques autour de z
c = math.cos(alpha); z = math.sqrt((1 + 2*c)/3); r = math.sqrt(1 - z*z)
E = [np.array([r*math.cos(t), r*math.sin(t), z]) for t in (0, 2*math.pi/3, 4*math.pi/3)]
H = 3*z                                    # hauteur de l'axe 0 -> a+b+c
trunc = 0.2*H                              # profondeur des troncatures
planes = []                                # (n, d) : n.x <= d
for i in range(3):
    j, k = [m for m in range(3) if m != i]
    n = np.cross(E[j], E[k]); n /= np.linalg.norm(n)
    if n @ E[i] < 0: n = -n
    planes.append((-n, 0.0)); planes.append((n, n @ E[i]))
planes.append((np.array([0, 0, -1.0]), -trunc))
planes.append((np.array([0, 0, 1.0]), H - trunc))
V = []
for a, b, cc in itertools.combinations(range(len(planes)), 3):
    A = np.array([planes[a][0], planes[b][0], planes[cc][0]])
    if abs(np.linalg.det(A)) < 1e-9: continue
    x = np.linalg.solve(A, [planes[a][1], planes[b][1], planes[cc][1]])
    if all(n @ x <= d + 1e-9 for n, d in planes) and not any(np.allclose(x, v) for v in V):
        V.append(x)
V = np.array(V); V[:, 2] -= trunc        # pose sur la face triangulaire basse
faces = []
for n, d in planes:
    idx = [i for i, v in enumerate(V) if abs(n @ (v + [0, 0, trunc]) - d) < 1e-7]
    if len(idx) < 3: continue
    cen = V[idx].mean(0); u = V[idx[0]] - cen; u /= np.linalg.norm(u); w = np.cross(n, u)
    idx.sort(key=lambda i: math.atan2((V[i]-cen) @ w, (V[i]-cen) @ u))
    faces.append((n, idx))
edges = {}
for fi, (n, idx) in enumerate(faces):
    for a, b in zip(idx, idx[1:] + idx[:1]):
        edges.setdefault(tuple(sorted((a, b))), []).append(fi)
print(len(V), "sommets,", len(faces), "faces,", len(edges), "aretes")

def rot(yaw, pitch):
    cy, sy, cp, sp = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch)
    Rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    Rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    return Rx @ Rz

def view(R, view_dir):
    """projette ; renvoie sommets 2D et aretes (visible?)"""
    P = V @ R.T
    out = []
    for (a, b), fs in edges.items():
        vis = any((R @ faces[f][0]) @ view_dir > 1e-9 for f in fs)
        out.append((a, b, vis))
    return P, out

S = 44.0  # mm par unite
def tikz_edges(P2, E2, ox, oy, red_face=None, R=None):
    L = []
    for a, b, vis in sorted(E2, key=lambda e: e[2]):
        st = "k" if vis else "hid"
        L.append(f"\\draw[{st}] ({ox+S*P2[a][0]:.2f},{oy+S*P2[a][1]:.2f}) -- ({ox+S*P2[b][0]:.2f},{oy+S*P2[b][1]:.2f});")
    return L

R0 = rot(math.radians(-20), 0)
P = V @ R0.T
out = []
# elevation : on regarde selon +y (x a droite, z en haut)
el = [(p[0], p[2]) for p in P]
ve = [(a, b, any((R0 @ faces[f][0])[1] < -1e-9 for f in fs)) for (a, b), fs in edges.items()]
# plan : vu de dessus (x a droite, y vers le bas de la feuille = vers l'observateur)
pl = [(p[0], -p[1]) for p in P]
vp = [(a, b, any((R0 @ faces[f][0])[2] > 1e-9 for f in fs)) for (a, b), fs in edges.items()]
# axonometrie
R1 = rot(math.radians(-20), math.radians(-68))
P1 = V @ R1.T
ax = [(p[0], p[1]) for p in P1]
va = [(a, b, any((R1 @ faces[f][0])[2] > 1e-9 for f in fs)) for (a, b), fs in edges.items()]

def emit(name, pts, eds, ox, oy):
    L = [f"% {name}"]
    for a, b, vis in sorted(eds, key=lambda e: e[2]):
        L.append(f"\\draw[{'k' if vis else 'hid'}] ({ox+S*pts[a][0]:.2f},{oy+S*pts[a][1]:.2f}) -- ({ox+S*pts[b][0]:.2f},{oy+S*pts[b][1]:.2f});")
    return L

xs = [p[0] for p in el]; zmax = max(p[1] for p in el)
LT = -12.0                                  # ligne de terre (mm)
lines = ["% genere par gen_poly.py"]
# elevation au-dessus de la ligne de terre, plan en dessous
lines += emit("elevation", el, ve, 0, 0)
ymin = min(p[1] for p in pl)
pl_off = LT - 10 - S*max(p[1] for p in pl)
lines += emit("plan", pl, vp, 0, pl_off)
# lignes de rappel
for i in range(len(V)):
    lines.append(f"\\draw[rap] ({S*el[i][0]:.2f},{S*el[i][1]:.2f}) -- ({S*pl[i][0]:.2f},{pl_off+S*pl[i][1]:.2f});")
lines.append(f"\\draw[lt] ({S*min(xs)-14:.2f},{LT}) -- ({S*max(xs)+14:.2f},{LT});")
lines.append(f"\\draw[lt] ({S*min(xs)-14:.2f},{LT}) ++(0,1.6) -- ++(0,-1.6) -- ++(3,0);")
lines.append(f"\\draw[lt] ({S*max(xs)+14:.2f},{LT}) ++(0,1.6) -- ++(0,-1.6) -- ++(-3,0);")
# face d'appui (triangle du bas) en rouge, en plan : les sommets z=0
base = [i for i, v in enumerate(V) if abs(v[2]) < 1e-7]
top = [i for i, v in enumerate(V) if abs(v[2] - (H-2*trunc)) < 1e-7]
for tri, oy, pts in ((top, pl_off, pl),):
    ang = sorted(tri, key=lambda i: math.atan2(pts[i][1], pts[i][0]))
    lines.append("\\draw[red] " + " -- ".join(f"({S*pts[i][0]:.2f},{oy+S*pts[i][1]:.2f})" for i in ang) + " -- cycle;")
open("poly_epure.tex", "w").write("\n".join(lines) + "\n")
# vue axonometrique separee
lines = emit("axonometrie", ax, va, 0, 0)
ang = sorted(top, key=lambda i: math.atan2(ax[i][1]-np.mean([ax[j][1] for j in top]), ax[i][0]-np.mean([ax[j][0] for j in top])))
lines.append("\\draw[red] " + " -- ".join(f"({S*ax[i][0]:.2f},{S*ax[i][1]:.2f})" for i in ang) + " -- cycle;")
open("poly_axo.tex", "w").write("\n".join(lines) + "\n")
