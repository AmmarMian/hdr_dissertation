# Mémoire d'HDR

Le mémoire est composé en deux volumes, compilés à partir d'un préambule commun :

- `volume1.pdf` : la synthèse (CV, contributions, conclusion) ;
- `volume2.pdf` : l'état des lieux (ch. 1 à 4) et les articles reproduits.

Chaque volume reprend les étiquettes de l'autre pour les renvois croisés (« ch. 2 (vol. II) »).

## Compiler

Il faut une distribution TeX avec `latexmk`, ainsi que `just` et `make`.

| Commande | Effet |
|---|---|
| `just build` | compile les deux volumes avec les articles joints (`papers/`) |
| `just build-nopapers` | compile les deux volumes sans les articles |
| `just volume 1` | compile un seul volume (renvois vers l'autre lus depuis son `.aux`) |
| `just chapter 5-Detection` | brouillon rapide d'un ou plusieurs chapitres d'un même volume (`draft-volN.pdf`) |
| `just figures` | régénère `gfx/generated/figures.toml` et `figures_parameters.tex` à partir des `prov.json` |
| `just clean` | supprime les fichiers de compilation |

Les figures TikZ sont externalisées dans `ext-tikz/` (cache non suivi par git).

## Organisation

```
volume1.tex, volume2.tex   points d'entrée (fixent \HDRVOLUME puis \input{dissertation})
dissertation.tex           structure commune aux deux volumes
classicthesis*.{sty,tex}   classe et configuration
design-style.tex           mise en page, couleurs, titres
design-tikz.tex            styles TikZ communs
Notations.tex              macros de notation
Chapters/                  chapitres 0 (CV) à 8 (perspectives)
FrontBackmatter/           pages liminaires et finales
gfx/                       figures : tikZ/ (schémas), generated/ (expériences),
                           chapter-*/ (figures reprises des articles)
papers/                    PDF des articles joints (non suivi)
scripts/                   gen_figures.py, update-publications.py
Bibliography.bib           bibliographie
Publications.bib           publications de l'auteur
design/specimens/          spécimens de fontes (référence)
marque-pages/              marque-page imprimé
```
