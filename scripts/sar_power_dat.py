r"""Puissance Monte Carlo sar_mc_power -> data.dat pour puissance-enligne.tex.

Usage : python3 scripts/sar_power_dat.py <fichier.npz> <dossier de sortie> [autres.npz ...]

Les T presents dans un des fichiers suivants remplacent ceux du premier (petits
T rejoues avec plus de tirages).

Colonnes : T, puis pour chaque detecteur l'estimation ponctuelle de P_D et son
ecart type bootstrap (seuil re-estime a chaque tirage), sous les noms
kron_off, kron_off_std, kron_on, ... Un npz sans dispersion (runs anterieurs
au commit c3b50e2 de simulations_hdr) donne des colonnes _std a nan.
"""

import sys
from pathlib import Path

import numpy as np

NAMES = {"K-SG": "kron_off", "K-SG-O": "kron_on", "SG": "full_off", "SG-O": "full_on"}

out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
head = ["T"] + [c for col in NAMES.values() for c in (col, col + "_std")]
rows = {}
for f in [sys.argv[1], *sys.argv[3:]]:
    d = np.load(f)
    cols = []
    for det in NAMES:
        p = d[f"{det}_power"]
        cols += [p, d[f"{det}_power_std"] if f"{det}_power_std" in d.files else np.full_like(p, np.nan)]
    rows.update({int(T): r for T, *r in zip(d["T"], *cols)})
with open(out / "data.dat", "w") as f:
    f.write(" ".join(head) + "\n")
    for T in sorted(rows):
        f.write(f"{T} " + " ".join(f"{x:.4f}" for x in rows[T]) + "\n")
print(out / "data.dat")
