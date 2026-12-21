# /// script
# requires-python = ">=3.9"
# dependencies = ["matplotlib>=3.5", "numpy"]
# ///
"""Etude bibliometrique : statistique contre apprentissage au colloque GRETSI.

Deux etapes :

    uv run etude_gretsi.py telecharger   # recupere les sources dans donnees/
    uv run etude_gretsi.py analyser      # dictionnaires, parts, figure, controle

L'analyse ne lit que les fichiers de donnees/ : elle est rejouable a
l'identique sans reseau. Le telechargement ecrit la date de la requete
dans donnees/requete.json.

Sources :
  1. gretsi.fr/archives/colloque/<annee> : actes complets (titre, auteurs,
     resume) de chaque edition. Source principale.
  2. API de HAL, communications dont le titre de conference contient
     GRETSI. Source de controle (couverture partielle, mots-cles en plus).
"""
import csv
import datetime as dt
import gzip
import html
import json
import math
import random
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

ICI = Path(__file__).resolve().parent
DONNEES = ICI / "donnees"
RESULTATS = ICI / "resultats"

# Editions effectivement tenues (liste de gretsi.fr/archives/colloque).
# Pas d'edition en 2021 : le colloque de Nancy a ete reporte a 2022, puis
# celui de Grenoble a eu lieu en 2023 pour revenir aux annees impaires.
EDITIONS = [2009, 2011, 2013, 2015, 2017, 2019, 2022, 2023, 2025]
GRAINE = 20261221
TAILLE_CONTROLE = 50
Z95 = 1.959963984540054

# ---------------------------------------------------------------------------
# Normalisation du texte
# ---------------------------------------------------------------------------


def normaliser(texte):
    """Minuscules, sans accents, ponctuation et tirets remplaces par des espaces."""
    t = unicodedata.normalize("NFKD", texte)
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = t.lower()
    t = t.replace("\u2019", "'").replace("\u2010", "-").replace("\u2013", "-")
    t = re.sub(r"[^a-z0-9]+", " ", t)
    return " " + re.sub(r"\s+", " ", t).strip() + " "


# ---------------------------------------------------------------------------
# Dictionnaires (fixes avant tout comptage). Expressions appliquees au texte
# normalise : minuscules, sans accents, tirets et apostrophes -> espaces.
# Les pluriels et les flexions sont pris par les suffixes optionnels.
# ---------------------------------------------------------------------------

DICTIONNAIRES = {
    "stat": [
        # tests d'hypotheses (le mot « test » seul est exclu : jeu de test, tester)
        r"tests? (d )?hypothese", r"tests? statistiques?", r"hypothes[ie]s test",
        r"statistical tests?", r"test statistics?", r"statistiques? de test",
        r"tests? du rapport", r"tests? d adequation", r"goodness of fit",
        r"neyman pearson", r"fausses? alarmes?", r"false alarms?", r"cfar",
        # detection
        r"detect(ion|ions|eur|eurs|rice|rices|er|or|ors|ing|ed|e|es|ee|ees)",
        # estimation
        r"estimat(ion|ions|eur|eurs|rice|rices|or|ors|e|es|ed|ing)",
        r"estim(er|e|es|ee|ees|ant)",
        # vraisemblance
        r"vraisemblances?", r"likelihoods?", r"glrt", r"rapport de vraisemblance",
        # bornes
        r"cramer rao", r"bornes? de cramer", r"cramer",
        # robustesse
        r"robust(e|es|esse|ness)?", r"m estimat(eur|eurs|or|ors|ion)",
        r"huber", r"tyler",
        # bayesien
        r"bayes(ien|ienne|iens|iennes|ian)?",
    ],
    "app": [
        r"apprentissages? profonds?", r"deep learning", r"deep neural",
        r"apprentissages? automatiques?", r"machine learning",
        r"apprentissages? statistiques?", r"statistical learning",
        r"apprentissages? (non |semi |auto |faiblement )?supervises?",
        r"(un|semi|self|weakly )?supervised learning", r"self supervised",
        r"apprentissages? par renforcement", r"reinforcement learning",
        r"apprentissages? de representations?", r"representation learning",
        r"apprentissages? par transfert", r"transfer learning",
        r"apprentissages? federes?", r"federated learning",
        r"reseaux? (de |profonds? de )?neurones?", r"reseaux? neuron(al|aux|ale|ales)",
        r"neural networks?", r"neural nets?", r"neural (operator|field|architecture)s?",
        r"reseaux? (profonds? )?convolut(ifs?|ionnels?)", r"convolutional neural",
        r"convolutional networks?", r"cnns?", r"u net", r"resnets?",
        r"transformers", r"vision transformer",
        r"(architecture|architectures|reseau|reseaux|modele|modeles|encodeur) (de type )?transformer",
        r"transformer (architecture|model|network|encoder|decoder)s?",
        r"self attention", r"auto attention", r"mecanismes? d attention",
        r"attention mechanisms?",
        r"auto ?encod(eur|eurs|er|ers)", r"autoencod(eur|eurs|er|ers)",
        r"gans?", r"reseaux? antagonist(e|es)", r"generative adversarial",
        r"lstm", r"(reseaux?|neural networks?) recurr?ents?", r"recurrent neural",
        r"graph neural", r"gnns?", r"perceptrons?", r"multilayer perceptron",
        r"retropropagation", r"backpropagation", r"back propagation",
        r"unroll(ed|ing)", r"unfold(ed|ing) (network|algorithm)s?",
        r"algorithmes? deroules?", r"denoising diffusion", r"diffusion models?",
        r"modeles? de diffusion (generatifs?|debruit\w*|probabilist\w*)",
        r"intelligence artificielle", r"artificial intelligence",
        r"llms?", r"large language models?", r"grands? modeles? de langage",
        r"foundation models?", r"modeles? de fondation", r"fine tuning",
        r"svms?", r"support vector", r"separateurs? a vaste marge",
        r"machines? a vecteurs? de support", r"random forests?",
        r"forets? aleatoires?",
    ],
    "geom": [
        r"riemann(ien|ienne|iens|iennes|ian)", r"varietes? riemann\w*",
        r"varietes? differentiel\w*", r"manifolds?", r"geodesi\w*",
        r"geometrie de l information", r"information geometry",
        r"metrique de fisher", r"fisher (rao )?metric", r"fisher rao",
        r"grassmann\w*", r"stiefel", r"groupes? de lie", r"lie groups?",
        r"espaces? tangents?", r"tangent spaces?", r"geometrie hyperbolique",
        r"hyperbolic (space|geometry)", r"matrices? (symetriques )?definies? positives?",
        r"(symmetric )?positive definite matri\w*",
    ],
}

# Variante stricte, pour l'analyse de sensibilite seulement : on retire les
# mots generiques (detection, estimation, robuste), sources de la plupart des
# faux positifs du controle manuel, et on ne garde que le vocabulaire propre
# a l'inference fondee sur un modele.
DICTIONNAIRES["stat_strict"] = [
    r"tests? (d )?hypothese", r"tests? statistiques?", r"hypothes[ie]s test",
    r"statistical tests?", r"test statistics?", r"statistiques? de test",
    r"tests? du rapport", r"neyman pearson", r"fausses? alarmes?",
    r"false alarms?", r"cfar", r"detecteurs?", r"detectors?",
    r"estimat(eur|eurs|or|ors)", r"vraisemblances?", r"likelihoods?", r"glrt",
    r"cramer", r"m estimat(eur|eurs|or|ors|ion)", r"huber", r"tyler",
    r"bayes(ien|ienne|iens|iennes|ian)?",
    r"maximum a posteriori", r"monte carlo par chaines? de markov", r"mcmc",
    r"filtres? particulaires?", r"particle filters?",
]

# Acronymes testes sur le texte d'origine, sensibles a la casse
# (« ia » en minuscules est trop ambigu une fois les accents retires).
ACRONYMES_CASSE = {"app": [r"\bIA\b", r"\bAI\b"]}

MOTIFS = {
    cat: re.compile(r"(?<= )(" + "|".join(f"(?:{m})" for m in ms) + r")(?= )")
    for cat, ms in DICTIONNAIRES.items()
}
MOTIFS_CASSE = {
    cat: re.compile("|".join(ms)) for cat, ms in ACRONYMES_CASSE.items()
}
CATEGORIES = ["stat", "app", "geom", "stat_strict"]
CATEGORIES_TABLE = ["stat", "app", "geom"]


def termes_trouves(texte_brut, cat):
    """Liste des occurrences d'une categorie dans un texte."""
    t = normaliser(texte_brut)
    trouves = [m.group(1) for m in MOTIFS[cat].finditer(t)]
    if cat in MOTIFS_CASSE:
        trouves += [m.group(0) for m in MOTIFS_CASSE[cat].finditer(texte_brut)]
    return trouves


def classer(texte_brut):
    return {cat: bool(termes_trouves(texte_brut, cat)) for cat in CATEGORIES}


# ---------------------------------------------------------------------------
# Statistiques
# ---------------------------------------------------------------------------


def wilson(k, n, z=Z95):
    if n == 0:
        return float("nan"), float("nan"), float("nan")
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return p, max(0.0, c - h), min(1.0, c + h)


# ---------------------------------------------------------------------------
# Telechargement
# ---------------------------------------------------------------------------

AGENT = {"User-Agent": "etude-bibliometrique-gretsi/1.0 (script academique)"}


def obtenir(url, timeout=120):
    req = urllib.request.Request(url, headers=AGENT)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def telecharger():
    DONNEES.mkdir(exist_ok=True)
    (DONNEES / "gretsi_html").mkdir(exist_ok=True)
    date = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    urls = {}
    for a in EDITIONS:
        url = f"https://gretsi.fr/archives/colloque/{a}"
        urls[a] = url
        brut = obtenir(url)
        with gzip.open(DONNEES / "gretsi_html" / f"{a}.html.gz", "wb") as f:
            f.write(brut)
        print(a, len(brut), "octets")
    # HAL
    base = "https://api.archives-ouvertes.fr/search/"
    params = {
        "q": "conferenceTitle_t:GRETSI",
        "fq": ["producedDateY_i:[2009 TO 2026]", "docType_s:(COMM OR POSTER)"],
        "fl": "docid,halId_s,title_s,abstract_s,keyword_s,producedDateY_i,"
              "conferenceStartDateY_i,conferenceTitle_s,language_s,docType_s,"
              "authFullName_s",
        "rows": 1000,
        "sort": "docid asc",
        "wt": "json",
        "cursorMark": "*",
    }
    docs = []
    while True:
        url = base + "?" + urllib.parse.urlencode(params, doseq=True)
        r = json.loads(obtenir(url))
        docs += r["response"]["docs"]
        if r["nextCursorMark"] == params["cursorMark"]:
            break
        params["cursorMark"] = r["nextCursorMark"]
    with open(DONNEES / "hal_gretsi.json", "w") as f:
        json.dump(docs, f, ensure_ascii=False, indent=0)
    p = dict(params)
    p.pop("cursorMark")
    with open(DONNEES / "requete.json", "w") as f:
        json.dump({"date_utc": date, "gretsi_urls": urls, "hal_api": base,
                   "hal_parametres": p, "hal_nombre": len(docs)},
                  f, ensure_ascii=False, indent=2)
    print("HAL :", len(docs), "notices")


# ---------------------------------------------------------------------------
# Lecture des sources
# ---------------------------------------------------------------------------


def nettoyer(s):
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def resume_ou_vide(brut):
    """Le site affiche un texte de remplacement quand le resume manque."""
    t = nettoyer(brut)
    return "" if t.lower().startswith("pas de r") else t


def lire_gretsi():
    com = []
    for a in EDITIONS:
        with gzip.open(DONNEES / "gretsi_html" / f"{a}.html.gz", "rt",
                       encoding="utf-8") as f:
            h = f.read()
        tete = re.search(r'<header class="section-header">(.*?)</header>', h, re.S)
        lieu = nettoyer(tete.group(1)) if tete else ""
        for bloc in h.split('list-group-item d-flex')[1:]:
            t = re.search(r"<strong>\s*(\d+)\.\s*(.*?)</strong>", bloc, re.S)
            r = re.search(r"<h5>R\S+sum\S+</h5>\s*<p>(.*?)</p>", bloc, re.S)
            pdf = re.search(r'href="(/data/colloque/pdf/[^"]+)"', bloc)
            aut = re.search(r"</strong>\s*</span>\s*<span class=\"d-block\">(.*?)</span>",
                            bloc, re.S)
            com.append({
                "annee": a,
                "numero": int(t.group(1)) if t else None,
                "titre": nettoyer(t.group(2)) if t else "",
                "auteurs": nettoyer(aut.group(1)) if aut else "",
                "resume": resume_ou_vide(r.group(1) if r else ""),
                "pdf": pdf.group(1) if pdf else "",
                "edition": lieu,
            })
    return com


def cle_titre(t):
    return normaliser(t).strip()[:120]


def dedoublonner(com):
    vus, sortie, doublons = set(), [], 0
    for c in com:
        k = (c["annee"], cle_titre(c["titre"]))
        if k in vus:
            doublons += 1
            continue
        vus.add(k)
        sortie.append(c)
    return sortie, doublons


def lire_hal():
    with open(DONNEES / "hal_gretsi.json") as f:
        docs = json.load(f)
    sortie, ecartes = [], {}
    for d in docs:
        a = d.get("conferenceStartDateY_i") or d.get("producedDateY_i")
        if a not in EDITIONS:
            ecartes[a] = ecartes.get(a, 0) + 1
            continue
        titres = d.get("title_s", [])
        sortie.append({
            "annee": a,
            "halId": d.get("halId_s"),
            "titre": titres[0] if titres else "",
            "texte": " . ".join(titres + d.get("abstract_s", [])
                                + d.get("keyword_s", [])),
            "a_resume": bool(d.get("abstract_s")),
            "a_motscles": bool(d.get("keyword_s")),
        })
    sortie, doublons = dedoublonner(sortie)
    return sortie, doublons, ecartes


# ---------------------------------------------------------------------------
# Analyse
# ---------------------------------------------------------------------------


def parts_par_annee(com, champ_texte):
    lignes = []
    for a in EDITIONS:
        sel = [c for c in com if c["annee"] == a]
        n = len(sel)
        if n == 0:
            continue
        ligne = {"annee": a, "n": n}
        for cat in CATEGORIES:
            k = sum(classer(champ_texte(c))[cat] for c in sel)
            p, b, h = wilson(k, n)
            ligne.update({f"k_{cat}": k, f"part_{cat}": p,
                          f"bas_{cat}": b, f"haut_{cat}": h})
        k = sum(all(classer(champ_texte(c))[x] for x in ("stat", "app")) for c in sel)
        ligne["k_les_deux"] = k
        lignes.append(ligne)
    return lignes


def ecrire_dat(lignes, chemin):
    cols = ["annee", "n"]
    for cat in CATEGORIES_TABLE:
        cols += [f"part_{cat}", f"bas_{cat}", f"haut_{cat}"]
    cols += [f"k_{cat}" for cat in CATEGORIES_TABLE] + ["k_les_deux"]
    noms = cols
    with open(chemin, "w") as f:
        f.write(" ".join(noms) + "\n")
        for l in lignes:
            f.write(" ".join(
                f"{l[c]:.4f}" if isinstance(l[c], float) else str(l[c])
                for c in cols) + "\n")


def figure(lignes, lignes_hal, chemin_base):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    styles = {"stat": ("#1f4e79", "Statistique (test, détection, estimation, …)"),
              "app": ("#b03a2e", "Apprentissage (réseaux de neurones, …)"),
              "geom": ("#5e7d32", "Géométrie riemannienne")}
    fig, ax = plt.subplots(figsize=(7.0, 3.9))
    x = [l["annee"] for l in lignes]
    for cat in CATEGORIES_TABLE:
        coul, nom = styles[cat]
        y = [100 * l[f"part_{cat}"] for l in lignes]
        b = [100 * l[f"bas_{cat}"] for l in lignes]
        h = [100 * l[f"haut_{cat}"] for l in lignes]
        ax.fill_between(x, b, h, color=coul, alpha=0.18, linewidth=0)
        ax.plot(x, y, "-o", color=coul, ms=4, lw=1.6, label=nom)
        if lignes_hal:
            xh = [l["annee"] for l in lignes_hal]
            yh = [100 * l[f"part_{cat}"] for l in lignes_hal]
            ax.plot(xh, yh, ":", color=coul, lw=1.0)
    ax.set_xticks(x)
    ax.set_xticklabels([f"{a}\n{l['n']}" for a, l in zip(x, lignes)], fontsize=7)
    ax.set_xlabel("édition (en dessous : nombre de communications)", fontsize=8)
    if lignes_hal:
        ax.plot([], [], ":", color="0.3", lw=1.0,
                label="même dictionnaire, notices HAL (titre, résumé, mots-clés)")
    ax.set_ylabel("part des communications (%)")
    ax.set_ylim(0, 100)
    ax.grid(axis="y", alpha=0.3)
    ax.spines[["top", "right"]].set_visible(False)
    ax.legend(fontsize=7.5, frameon=False, loc="upper left")
    ax.set_title("Colloque GRETSI : titres et résumés (actes gretsi.fr)\n"
                 "bandes : intervalles de Wilson à 95 %",
                 fontsize=8)
    fig.tight_layout()
    fig.savefig(str(chemin_base) + ".pdf")
    fig.savefig(str(chemin_base) + ".png", dpi=200)


def echantillon_controle(com):
    rng = random.Random(GRAINE)
    pool = [c for c in com if c["annee"] >= 2015]
    return rng.sample(pool, TAILLE_CONTROLE)


def accord_controle(ech, texte):
    """Compare le classement manuel (controle_manuel.csv) a l'automatique.

    Les etiquettes automatiques sont recalculees ici : seules les colonnes
    manuel_* du fichier sont lues, pour que le controle suive le dictionnaire.
    """
    chemin = ICI / "controle_manuel.csv"
    if not chemin.exists():
        return None
    with open(chemin) as f:
        manuel = {int(m["id"]): m for m in csv.DictReader(f)}
    for i, c in enumerate(ech):
        if manuel[i]["titre"] != c["titre"]:
            raise RuntimeError(f"echantillon {i} : titre different du controle")
    res = {}
    for cat in CATEGORIES:
        col = "manuel_stat" if cat == "stat_strict" else f"manuel_{cat}"
        vp = fp = fn = vn = 0
        for i, c in enumerate(ech):
            h = manuel[i][col].strip() == "1"
            a = classer(texte(c))[cat]
            vp += h and a
            fp += a and not h
            fn += h and not a
            vn += (not h) and (not a)
        n = vp + fp + fn + vn
        po = (vp + vn) / n
        pe = ((vp + fp) * (vp + fn) + (fn + vn) * (fp + vn)) / n / n
        kappa = (po - pe) / (1 - pe) if pe < 1 else float("nan")
        res[cat] = {"n": n, "vp": vp, "fp": fp, "fn": fn, "vn": vn,
                    "accord": po, "accord_ic": wilson(vp + vn, n)[1:],
                    "kappa": kappa}
    return res


def analyser():
    RESULTATS.mkdir(exist_ok=True)
    com, doublons = dedoublonner(lire_gretsi())
    texte = lambda c: c["titre"] + " . " + c["resume"]
    sans_resume = {a: sum(1 for c in com if c["annee"] == a and not c["resume"])
                   for a in EDITIONS}

    # table complete par communication
    with open(RESULTATS / "communications_classees.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["annee", "numero", "titre", "stat", "app", "geom",
                    "termes_stat", "termes_app", "termes_geom"])
        for c in com:
            t = texte(c)
            w.writerow([c["annee"], c["numero"], c["titre"]]
                       + [int(classer(t)[k]) for k in CATEGORIES_TABLE]
                       + ["; ".join(sorted(set(termes_trouves(t, k))))
                          for k in CATEGORIES_TABLE])

    lignes = parts_par_annee(com, texte)
    ecrire_dat(lignes, ICI / "parts.dat")

    hal, doublons_hal, ecartes = lire_hal()
    lignes_hal = parts_par_annee(hal, lambda c: c["texte"])
    ecrire_dat(lignes_hal, RESULTATS / "parts_hal.dat")

    # couverture HAL : notices HAL dont le titre retrouve une communication
    cles = {(c["annee"], cle_titre(c["titre"])) for c in com}
    couverture = {}
    for a in EDITIONS:
        n_g = sum(1 for c in com if c["annee"] == a)
        hal_a = [h for h in hal if h["annee"] == a]
        trouves = sum(1 for h in hal_a if (a, cle_titre(h["titre"])) in cles)
        couverture[a] = {"gretsi": n_g, "hal": len(hal_a),
                         "hal_retrouves": trouves,
                         "hal_avec_resume": sum(h["a_resume"] for h in hal_a),
                         "hal_avec_motscles": sum(h["a_motscles"] for h in hal_a)}

    # termes les plus frequents par categorie, pour l'audit du dictionnaire
    freq = {k: {} for k in CATEGORIES}
    for c in com:
        if c["annee"] < 2015:
            continue
        for k in CATEGORIES:
            for t in set(termes_trouves(texte(c), k)):
                freq[k][t] = freq[k].get(t, 0) + 1

    # echantillon de controle (sans les etiquettes automatiques)
    ech = echantillon_controle(com)
    with open(RESULTATS / "echantillon_controle.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["id", "annee", "numero", "titre", "resume"])
        for i, c in enumerate(ech):
            w.writerow([i, c["annee"], c["numero"], c["titre"], c["resume"]])
    with open(RESULTATS / "echantillon_auto.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["id", "annee", "numero"] + [f"auto_{k}" for k in CATEGORIES])
        # stat_strict est compare au meme classement manuel que stat
        for i, c in enumerate(ech):
            cl = classer(texte(c))
            w.writerow([i, c["annee"], c["numero"]] + [int(cl[k]) for k in CATEGORIES])
    accord = accord_controle(ech, texte)

    figure(lignes, lignes_hal, ICI / "figure_parts")

    bilan = {
        "communications_gretsi": len(com), "doublons_gretsi": doublons,
        "sans_resume_gretsi": {str(a): v for a, v in sans_resume.items()},
        "hal_notices_retenues": len(hal), "hal_doublons": doublons_hal,
        "hal_ecartees_annee_hors_edition": {str(k): v for k, v in ecartes.items()},
        "couverture_hal": couverture,
        "parts_gretsi": lignes, "parts_hal": lignes_hal,
        "termes_frequents_2015_2025": {
            k: sorted(v.items(), key=lambda x: -x[1])[:25] for k, v in freq.items()},
        "controle_manuel": accord,
    }
    with open(RESULTATS / "bilan.json", "w") as f:
        json.dump(bilan, f, ensure_ascii=False, indent=1)
    for l in lignes:
        print(l["annee"], l["n"], *(f"{k}={100*l['part_'+k]:.1f}% "
                                    f"[{100*l['bas_'+k]:.1f};{100*l['haut_'+k]:.1f}]"
                                    for k in CATEGORIES))
    print("couverture HAL", {a: (v["hal"], v["gretsi"]) for a, v in couverture.items()})
    print("controle", accord)


if __name__ == "__main__":
    etape = sys.argv[1] if len(sys.argv) > 1 else "analyser"
    {"telecharger": telecharger, "analyser": analyser}[etape]()
