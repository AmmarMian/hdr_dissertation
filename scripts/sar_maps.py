r"""Cartes de détection UAVSAR -> PNG en niveaux d'encre + prov.json + stats.

Usage : python3 scripts/sar_maps.py <run_dir>
  <run_dir>/full/   : gaussian_*.npy, dcg_*.npy           -> cartes-uavsar
  <run_dir>/repK/   : {offline,online}_{dcg,kronecker}    -> enligne-uavsar (T = 68 K)
  <run_dir>/datesN/ : idem, N premieres dates seulement   -> enligne-uavsar (T = N)

Chaque carte est passée au log10 puis bornée aux centiles 2 et 99,5 d'une carte
de référence (elle-même pour cartes-uavsar, la version hors ligne du même
détecteur et du même T pour enligne-uavsar), et rendue en inferno. Un pixel de
carte = un pixel d'image. Les bornes et graduations de chaque échelle sont
écrites dans echelles.tex (macros \echelle<nom>{min}{max}{ticks}{labels}).
"""

import json
import sys
from pathlib import Path

import numpy as np
from matplotlib import colormaps
from PIL import Image

JET = colormaps["inferno"]
GEN = Path("gfx/generated/sar_det_uavsar")


def load(d: Path, prefix: str):
    f = sorted(d.glob(prefix + "*.npy"))
    if len(f) != 1:
        raise SystemExit(f"{d}/{prefix}*: {len(f)} fichiers")
    meta = json.loads(f[0].with_suffix(".json").read_text())
    return np.log10(np.maximum(np.load(f[0]).astype(float), 1e-12)), meta


def bounds(ref):
    return np.nanpercentile(ref, 2), np.nanpercentile(ref, 99.5)


def to_png(a, lo, hi, out: Path):
    t = np.clip((a - lo) / (hi - lo), 0, 1)
    rgb = JET(t)[..., :3] * 255
    Image.fromarray(rgb.round().astype(np.uint8)).save(out)


def fmt(v):
    s = f"{v:,.0f}" if v >= 1 else f"{v:g}"
    return s.replace(",", "\\,").replace(".", "{,}")


def echelle(name, lo, hi):
    """Macro TeX : bornes log10 et graduations 1-1,5-2-3-5-7 en valeurs de la statistique."""
    vals = [m * 10.0**k for k in range(int(np.floor(lo)) - 1, int(np.ceil(hi)) + 1)
            for m in (1, 1.5, 2, 3, 5, 7) if lo <= np.log10(m * 10.0**k) <= hi]
    if len(vals) > 5:
        vals = [v for v in vals if f"{v:g}"[0] in "125"]
    ticks = ",".join(f"{np.log10(v):.4f}" for v in vals)
    labels = ",".join("{" + fmt(v) + "}" for v in vals)
    return (f"\\def\\echelle{name}{{{{{lo:.4f}}}{{{hi:.4f}}}"
            f"{{{ticks}}}{{{labels}}}}}")


def spearman(a, b):
    ra = np.argsort(np.argsort(a.ravel())).astype(float)
    rb = np.argsort(np.argsort(b.ravel())).astype(float)
    return float(np.corrcoef(ra, rb)[0, 1])


def prov(meta, fid, extra):
    args = {k: v for k, v in meta["args"].items()
            if k in ("window_size", "wavelet", "wavelet_R", "wavelet_L", "iter_max", "tol")}
    if not args.get("wavelet"):
        args = {k: v for k, v in args.items() if not k.startswith("wavelet")}
    args.update(extra)
    return {
        "git_sha": meta["git_sha"], "script": "scripts/sar_maps.py", "args": args,
        "hdr": {"id": fid, "exp": "sar_det_uavsar", "run_id": "20261209",
                "commit_sha": meta["git_sha"], "sha_short": meta["git_sha"].rstrip("*")[:7],
                "run_date": "2026-12-09", "run_month": "2026-12",
                "seed": "deterministic", "embed_npy": False},
    }


def main(run: Path):
    # Carte complète : gaussien et robuste hors ligne
    full = run / "full"
    if full.exists():
        out = GEN / "cartes-uavsar"
        out.mkdir(parents=True, exist_ok=True)
        ech = []
        for name in ("gaussian", "dcg"):
            a, meta = load(full, name + "_")
            lo, hi = bounds(a)
            to_png(a, lo, hi, out / f"{name}.png")
            ech.append(echelle(name.capitalize(), lo, hi))
            ech.append(f"\\def\\temps{name.capitalize()}{{{meta['elapsed_s']:.1f}}}".replace(".", "{,}"))
            print(name, a.shape, f"{meta['elapsed_s']:.1f} s", 10**lo, 10**hi)
        cmap = " ".join("rgb255=({},{},{})".format(*(np.array(JET(t)[:3]) * 255).round().astype(int))
                        for t in np.linspace(0, 1, 17))
        ech.insert(0, "\\pgfplotsset{colormap={inferno}{" + cmap + "}}")
        (out / "echelles.tex").write_text("\n".join(ech) + "\n")
        p = prov(meta, "cartes-uavsar",
                 {"scene": "SDelta_28518_02 seg. 1, 500x800", "dates": 68, "backend": "torch-cuda"})
        (out / "prov.json").write_text(json.dumps(p, indent=2, ensure_ascii=False))

    # Hors ligne / en ligne, zone 200x200, T = 68 x rep ou N dates. Une carte en ligne
    # absente (calcul en cours) est simplement sautée : la figure affiche alors
    # une case vide, remplie au build suivant.
    reps = sorted([(68 * int(d.name[3:]), d) for d in run.glob("rep*")]
                  + [(int(d.name[5:]), d) for d in run.glob("dates*")])
    if reps:
        out = GEN / "enligne-uavsar"
        out.mkdir(parents=True, exist_ok=True)
        for old in out.glob("*.png"):
            old.unlink()
        rows, macros, metas = ["T det rho ratio_median"], [], {}
        for i, (T, d) in enumerate(reps):
            for det, offp, onp in (("dcg", "dcg_torch", "dcg_online_"),
                                   ("kronecker", "kronecker_a3b4_torch", "kronecker_online_")):
                tag = ("Rob" if det == "dcg" else "Kro") + "ABCDEF"[i]  # rang de la ligne
                if not list(d.glob(offp + "*.npy")):
                    continue
                off, meta = load(d, offp)
                metas[det] = meta
                lo, hi = bounds(off)
                to_png(off, lo, hi, out / f"off_{det}_T{T}.png")
                macros.append(echelle(tag, lo, hi))
                macros.append(f"\\def\\toff{tag}{{{meta['elapsed_s']:.0f}}}")
                if list(d.glob(onp + "*.npy")):
                    on, mon = load(d, onp)
                    to_png(on, lo, hi, out / f"on_{det}_T{T}.png")
                    rho = spearman(off, on)
                    ratio = float(np.median(10 ** (on - off)))
                    rows.append(f"{T} {det} {rho:.4f} {ratio:.3f}")
                    macros.append(f"\\def\\rho{tag}{{{rho:.3f}}}".replace(".", "{,}"))
                    macros.append(f"\\def\\ton{tag}{{{mon['elapsed_s']:.0f}}}")
                    print(T, det, off.shape, f"rho={rho:.4f} ratio={ratio:.3f}", f"it={mon['args'].get('iter_max')}")
                else:
                    print(T, det, "en ligne absent")
        (out / "rho.dat").write_text("\n".join(rows) + "\n")
        cmap = " ".join("rgb255=({},{},{})".format(*(np.array(JET(t)[:3]) * 255).round().astype(int))
                        for t in np.linspace(0, 1, 17))
        macros.insert(0, "\\pgfplotsset{colormap={inferno}{" + cmap + "}}")
        (out / "echelles.tex").write_text("\n".join(macros) + "\n")
        p = prov(metas["dcg"], "enligne-uavsar",
                 {"scene": "SDelta_28518_02 seg. 1, l.150-350 c.300-500",
                  "dates": ", ".join(str(T) for T, _ in reps),
                  "iter_max_h1": 30, "backend": "torch-cuda"})
        (out / "prov.json").write_text(json.dumps(p, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
