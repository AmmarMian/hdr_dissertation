"""Pull the curves out of generated plot.tex files: one .dat per (panel, curve)."""
import re, sys
from pathlib import Path
G = Path(__file__).resolve().parents[2] / "gfx/generated"
FIGS = {"mse": "sar_mc_kron_mse/mse-icrb", "powk": "sar_mc_power/puissance-k",
        "powg": "sar_mc_power/puissance-gaussien", "conv": "context_riemann_convergence/convergence",
        "mp": "learning_marchenko_pastur/marchenko", "tyl": "sonar_tyler_conv/convergence-tyler"}
out = Path(__file__).parent / "data"
for tag, rel in FIGS.items():
    tex = (G / rel / "plot.tex").read_text()
    panels = re.split(r"\\nextgroupplot|\\begin\{axis\}", tex)[1:]
    for p, body in enumerate(panels):
        for c, (opts, tab) in enumerate(re.findall(r"\\addplot\s*\[([^\]]*)\]\s*table\s*(?:\[[^\]]*\])?\s*\{%?\n(.*?)\};", body, re.S)):
            rows = [l for l in tab.strip().splitlines() if l.strip() and not l.lstrip()[0].isalpha()]
            (out / f"{tag}_p{p}_c{c}.dat").write_text("x y\n" + "\n".join(r.split()[0] + " " + r.split()[1] for r in rows) + "\n")
            print(tag, p, c, len(rows), opts[:60])

# histogram bars of the Marchenko-Pastur panels: \draw ... rectangle, left edge and height
tex = (G / FIGS["mp"] / "plot.tex").read_text()
for p, body in enumerate(re.split(r"\\nextgroupplot|\\begin\{axis\}", tex)[1:]):
    bars = re.findall(r"\(axis cs:([-\d.e]+),0\) rectangle \(axis cs:([-\d.e]+),([-\d.e]+)\)", body)
    rows = [f"{a} {h}" for a, b, h in bars] + ([f"{bars[-1][1]} {bars[-1][2]}"] if bars else [])
    (out / f"mp_p{p}_hist.dat").write_text("x y\n" + "\n".join(rows) + "\n")
    print("mp hist", p, len(bars))
