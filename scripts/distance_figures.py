#!/usr/bin/env python3
"""Ecart en pages entre chaque figure (ou tableau) et le premier endroit qui la cite.

    python3 scripts/distance_figures.py          # apres `just build`

Lit les .synctex via `synctex view`, donc la position reelle du renvoi dans le PDF.
"""
import re
import subprocess
from pathlib import Path

VOL = {1: "5-Detection 6-Apprentissage 7-SPDNet 8-Perspectives", 2: "1-Covariance 2-Distributions 3-Riemann 4-GeometrieInformation"}
for v, chapters in VOL.items():
    pdf = f"volume{v}.pdf"
    def page(path, line):
        out = subprocess.run(["synctex", "view", "-i", f"{line}:0:{path}", "-o", pdf], capture_output=True, text=True).stdout
        pages = [int(p) for p in re.findall(r"^Page:(\d+)", out, re.M)]
        return min(pages) if pages else None
    for ch in chapters.split():
        path = Path(f"Chapters/{ch}.tex").resolve()
        text = path.read_text()
        for m in re.finditer(r"\\begin\{(figure|table)\*?\}.*?\\end\{\1\*?\}", text, re.S):
            lab = re.search(r"\\label\{([^}]*)\}", m[0])
            if not lab:
                continue
            refs = [r.start() for r in re.finditer(r"\\[cC]ref\{[^}]*" + re.escape(lab[1]) + r"\b", text) if not m.start() < r.start() < m.end()]
            aux = Path(f"volume{v}.aux").read_text()
            n = re.search(re.escape(lab[1]) + r"\}\{\{([^}]*)\}\{(\w+)\}", aux)
            cite = page(path, text[:refs[0]].count("\n") + 1) if refs else None
            here = page(path, text[:m.start() + m[0].index("\\caption")].count("\n") + 1)
            print(f"vol{v} {ch[:6]} {n[1] if n else '?':5} p.{n[2] if n else '?':4} pdf {here} cite {cite} ecart {here - cite if here and cite else '?'}  {lab[1]}")
