#!/usr/bin/env python3
"""Regenerate figures.toml and figures_parameters.tex from prov.json files."""

import json
import re
import shlex
from pathlib import Path


DOCS_BASE_URL = "https://ammarmian.fr/simulations_hdr"
INFRA_PARAMS = {"storage_path", "export_path", "output_dir"}
# Options d'execution sans effet sur le resultat : absentes de la marge.
RUN_OPTIONS = {"backend", "n_workers", "export", "show_interactive", "debug",
               "chunk_size", "batch", "export_tikz", "quiet", "log_debug",
               "report_memory", "splitting", "iteration_chunk", "data_path", "workers", "with"}
# Options de mise en page, et options heritees du parseur commun que
# l'experience n'utilise pas.
LAYOUT_PARAMS = {"axis_width", "axis_height"}
UNUSED_PARAMS = {"learning_hyperspectral_rmt": {"n_trials"}}

# Figures imprimees cote a cote dans une meme legende : la seconde ne donne que
# ce qui la distingue de la premiere.
COMPANIONS = {"puissance-gaussien": "puissance-k"}


def to_camel(fig_id: str) -> str:
    return "".join(w.capitalize() for w in fig_id.replace("_", "-").split("-"))


def tex_escape(s: str) -> str:
    """Make an arbitrary provenance value safe to typeset.

    Values come from experiment CLI args, so they can hold anything a shell
    would accept -- including a backslash, when a parameter carries a LaTeX
    length such as "0.45\\textwidth". Left as-is, that would be expanded as a
    macro inside the caption and break the build, so every TeX-special
    character is neutralised here.
    """
    replacements = {
        "\\": r"\textbackslash{}",
        "{": r"\{",
        "}": r"\}",
        "_": r"\_",
        "$": r"\$",
        "&": r"\&",
        "#": r"\#",
        "%": r"\%",
        "~": r"\textasciitilde{}",
        "^": r"\textasciicircum{}",
    }
    # The backslash is substituted first, and its replacement contains braces,
    # so the remaining rules are applied to the untouched parts only.
    out = []
    for char in s:
        out.append(replacements.get(char, char))
    tex = "".join(out)
    # Un nom plus long que la marge doit pouvoir se couper, en dernier recours.
    tex = re.sub(r"(\\_|@)", r"\1\\provBreak{}", tex)
    return re.sub(r"(?<=[A-Za-z])-(?=[A-Za-z])", r"-\\provBreak{}", tex)


def short_sha(sha: str) -> str:
    """Seven characters; a trailing * (uncommitted changes) is spelled out."""
    return sha.rstrip("*")[:7] + (" (modifié)" if sha.endswith("*") else "")


def command_options(commands: list) -> dict:
    """Options of the recorded command lines: every value taken, in order."""
    seen, count = {}, {}
    for c in commands:
        tokens = shlex.split(c["cmd"])
        i = 0
        while i < len(tokens):
            if not tokens[i].startswith("--"):
                i += 1
                continue
            key = tokens[i][2:].replace("-", "_")
            i += 1
            values = []
            while i < len(tokens) and not tokens[i].startswith("--"):
                values += [v for v in tokens[i].split(",") if v]
                i += 1
            count[key] = count.get(key, 0) + 1
            for v in values or ["True"]:
                try:  # 1e-3 et 0.001 sont la meme valeur
                    same = any(float(v) == float(w) for w in seen.get(key, []))
                except ValueError:
                    same = v in seen.get(key, [])
                if not same:
                    seen.setdefault(key, []).append(v)
    for key, values in seen.items():
        if values == ["True"] and count[key] < len(commands):
            seen[key] = ["False", "True"]
        try:
            seen[key] = sorted(values, key=float)
        except ValueError:
            pass
    for key in [k for k in seen if k.startswith("no_")]:  # --no-x : x=False
        flip = {"True": "False", "False": "True"}
        seen[key[3:]] = [flip.get(v, v) for v in seen.pop(key)]
    if "wavelet" not in seen:
        seen = {k: v for k, v in seen.items() if not k.startswith("wavelet_")}
    return seen


def provenance(d: dict) -> list:
    """(key, value) pairs printed with a figure."""
    h, args, commands = d.get("hdr", {}), d.get("args", {}), d.get("commands", [])
    shas = [c["commit"] for c in commands] or [d.get("git_sha") or h.get("sha_short", "")]
    items = [("sha", ", ".join(dict.fromkeys(short_sha(str(s)) for s in shas))),
             ("date", h.get("run_date", "")), ("run", h.get("run_id", "?"))]

    # Les args d'un run importe a la main sont une description libre : on ne les
    # garde que s'ils couvrent les options des commandes (sortie du parseur).
    options = command_options(commands)
    skip = INFRA_PARAMS | RUN_OPTIONS | LAYOUT_PARAMS | UNUSED_PARAMS.get(h.get("exp"), set())
    used = set(options) - skip
    parsed = not commands or (used and used <= set(args))
    params = {**(args if parsed else {}), **options}
    if not params and "source" in args:
        params["source"] = re.split(r"[,(]", args["source"])[0].strip()
    seed = str(h.get("seed", ""))
    own = str(params.pop("seed", ""))
    seed = next((v for v in (own, seed) if v.isdigit()), None)
    if "seeds" not in params:
        params = {"seed": seed, **params}
    for key, value in params.items():
        if key in skip or value is None or value in ("", "None", ["None"]):
            continue
        if isinstance(value, (list, tuple)):
            value = ", ".join(map(str, value))
        items.append((key, re.sub(r",(?=\S)", ", ", str(value))))
    return [(tex_escape(str(k)), tex_escape(str(v))) for k, v in items]


def main():
    gen = Path("gfx/generated")
    prov_files = sorted(gen.rglob("prov.json"))
    by_id = {pf.parent.name: provenance(json.loads(pf.read_text())) for pf in prov_files}

    # --- figures.toml ---
    toml_lines = [
        "# figures.toml — registered figures for the HDR dissertation",
        "# Auto-generated from prov.json files — do not edit by hand.",
        "",
    ]

    # --- figures_parameters.tex ---
    tex_lines = [
        "% Auto-generated figure provenance commands — do not edit by hand.",
        r"% Usage: \provMyFigId expands to formatted provenance string.",
        r"% Customise the look by redefining \provStyle, \provKey, \provVal, \provSep.",
        "",
        r"\providecommand{\provStyle}[1]{\begingroup\footnotesize\color{gray}\ttfamily #1\endgroup}",
        r"\providecommand{\provKey}[1]{#1=}",
        r"\providecommand{\provVal}[1]{#1}",
        r"\providecommand{\provSep}{\,\textperiodcentered\,}",
        r"\providecommand{\provBreak}{\penalty900\relax}",
        r"\providecommand{\provLink}[2]{\href{#1}{#2}}",
        r"\providecommand{\provQR}[1]{\protect\qrcode[height=1cm]{#1}}",
        r"\providecommand{\provMarginQR}[2][0pt]{\marginnote{\centering\provQR{#2}\\[2pt]\provStyle{Code}}[#1]}",
        r"% \provX passe \provXFull a \provRecord : sous le code QR quand la",
        r"% legende est en marge, compose sur place sinon.",
        r"\providecommand{\provRecord}[1]{#1}",
        "",
    ]

    for pf in prov_files:
        d = json.loads(pf.read_text())
        h = d.get("hdr", {})
        fid = h.get("id", pf.parent.name)
        exp = h.get("exp", "")
        sha = h.get("sha_short", "")
        run_date = h.get("run_date", "")
        seed = h.get("seed", "")
        embed = str(h.get("embed_npy", False)).lower()

        toml_lines += [
            f"[figures.{fid}]",
            f'exp       = "{exp}"',
            f'sha       = "{sha}"',
            f'run_date  = "{run_date}"',
            f'seed      = "{seed}"',
            f"embed_npy = {embed}",
            "",
        ]

        cmd_name = "prov" + to_camel(fid)
        exp_url = f"{DOCS_BASE_URL}/experiments/{exp}/"
        items = by_id[pf.parent.name]
        if fid in COMPANIONS:
            first = by_id[COMPANIONS[fid]]
            items = [it for it in items if it not in first or it[0] == "sha"]

        inner = r" \provSep ".join(
            r"\provKey{" + k + r"}\provBreak\provVal{" + v + "}"
            for k, v in items
        )
        tex_lines.append(
            r"\DeclareRobustCommand{" + "\\" + cmd_name + "}"
            + r"{\provRecord{" + "\\" + cmd_name + "Full}}"
        )
        tex_lines.append(
            r"\providecommand{" + "\\" + cmd_name + "Full}"
            + r"{\provStyle{" + inner + "}}"
        )
        tex_lines.append(
            r"\providecommand{" + "\\" + cmd_name + "QR}[1][0pt]"
            + r"{\provMarginQR[#1]{" + exp_url + "}}"
        )

    (gen / "figures.toml").write_text("\n".join(toml_lines) + "\n")
    (gen / "figures_parameters.tex").write_text("\n".join(tex_lines) + "\n")
    print(f"figures.toml + figures_parameters.tex: {len(prov_files)} figure(s)")


if __name__ == "__main__":
    main()
