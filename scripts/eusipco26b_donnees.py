#!/usr/bin/env python3
"""Courbes de convergence d'EUSIPCO26b (fig. 3 et 4) : sources TikZ de l'article -> tables .dat.

    python3 scripts/eusipco26b_donnees.py convergence_figure.tex gfx/chapter-spdnet/eusipco26b/donnees

Une table par jeu de donnees et taux de participation : tour, puis moyenne,
moyenne - ecart type et moyenne + ecart type de chaque methode. Le decalage
horizontal de +-1,5 tour que l'article applique a ProjAvg et RLAvg est retire.
"""
import re
import sys
from pathlib import Path

source, out = Path(sys.argv[1]), Path(sys.argv[2])
COLOURS = {"eegnetcolor": "eegnet", "projavgcolor": "projavg", "rlavgcolor": "rlavg"}
for name, figure in zip(("weibo", "physionet"), source.read_text().split(r"\begin{figure}")[1:]):
    curves = {}
    for plot in figure.split(r"\addplot[")[1:]:
        if "coordinates" not in plot:
            continue
        options, rest = plot.split("coordinates", 1)
        method = COLOURS[options.split(",")[0]]
        points = [(float(x), float(y)) for x, y in re.findall(r"\(([-\d.]+),([-\d.]+)\)", rest.split("};")[0])]
        band = re.search(r"name path=\w_[a-z]+(\d+)_([ul])", options)
        if band:
            key = (band[1], method, {"u": "haut", "l": "bas"}[band[2]])
        else:
            key = ("50" if "dashed" in options else "100", method, "moy")
            shift = {"eegnet": 0, "projavg": 1.5, "rlavg": -1.5}[method]
            points = [(x + shift, y) for x, y in points]
        assert key not in curves, key
        curves[key] = points
    for share in ("100", "50"):
        keys = [(share, m, s) for m in COLOURS.values() for s in ("moy", "bas", "haut")]
        rounds = [x for x, _ in curves[keys[0]]]
        for k in keys:
            assert [x for x, _ in curves[k]] == rounds, k
        for m in COLOURS.values():
            for i in range(len(rounds)):
                lo, mid, hi = (curves[(share, m, s)][i][1] for s in ("bas", "moy", "haut"))
                assert abs((lo + hi) / 2 - mid) < .011, (name, share, m, rounds[i], lo, mid, hi)
        with open(out / f"{name}_{share}.dat", "w") as f:
            f.write("tour " + " ".join(f"{m}_{s}" for _, m, s in keys) + "\n")
            for i, x in enumerate(rounds):
                f.write(f"{x:g} " + " ".join(f"{curves[k][i][1]:.2f}" for k in keys) + "\n")
        print(name, share, len(rounds), "tours", {m: curves[(share, m, "moy")][-1][1] for m in COLOURS.values()})
