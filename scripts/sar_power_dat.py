r"""Puissance Monte Carlo sar_mc_power -> data.dat pour puissance-enligne.tex.

Usage : python3 scripts/sar_power_dat.py <fichier.npz> <dossier de sortie>

Colonnes : T, puis pour chaque detecteur l'estimation ponctuelle de P_D et son
ecart type bootstrap (seuil re-estime a chaque tirage), sous les noms
kron_off, kron_off_std, kron_on, ... Un npz sans dispersion (runs anterieurs
au commit c3b50e2 de simulations_hdr) donne des colonnes _std a nan.
"""

import sys
from pathlib import Path

import numpy as np

NAMES = {"K-SG": "kron_off", "K-SG-O": "kron_on", "SG": "full_off", "SG-O": "full_on"}

d = np.load(sys.argv[1])
out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
cols, head = [d["T"]], ["T"]
for det, col in NAMES.items():
    p = d[f"{det}_power"]
    s = d[f"{det}_power_std"] if f"{det}_power_std" in d.files else np.full_like(p, np.nan)
    cols += [p, s]; head += [col, col + "_std"]
with open(out / "data.dat", "w") as f:
    f.write(" ".join(head) + "\n")
    for row in zip(*cols):
        f.write(f"{int(row[0])} " + " ".join(f"{x:.4f}" for x in row[1:]) + "\n")
print(out / "data.dat")
