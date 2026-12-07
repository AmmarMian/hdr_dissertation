# HDR Dissertation

# -synctex=1 : indispensable pour la recherche avant/arriere entre l'editeur
# et la visionneuse PDF (le .synctex.gz suit toujours la derniere compilation)
latexmk_flags := "-pdf -interaction=nonstopmode -synctex=1"

# List available commands
default:
    @just --list

# Regenerate figures.toml and figures_parameters.tex from prov.json files
figures:
    python3 scripts/gen_figures.py

# Le memoire n'existe qu'en deux volumes (plus de document unique depuis le
# 2026-12-05) : volume1.pdf (synthese : CV, contributions, conclusion) et
# volume2.pdf (etat des lieux, articles reproduits). Chacun importe les
# etiquettes de l'autre (renvois « chapitre 2 (vol. II) »), d'ou l'alternance :
# volume 2, volume 1, puis volume 2 pour les renvois vers le volume 1.
build: (mode "") _volumes

# Les deux volumes sans les pdf des articles joints (papers/ absent)
build-nopapers: (mode "\\def\\NOPAPERS{1}") _volumes

# ancien nom de `build`
volumes: build

# Un seul volume, p. ex. `just volume 1` (renvois vers l'autre lus depuis son .aux)
volume n: (mode "")
    latexmk {{latexmk_flags}} volume{{n}}.tex
    make -f volume{{n}}.makefile
    latexmk {{latexmk_flags}} volume{{n}}.tex

[private]
_volumes:
    latexmk {{latexmk_flags}} volume2.tex
    make -f volume2.makefile
    latexmk {{latexmk_flags}} volume1.tex
    make -f volume1.makefile
    latexmk {{latexmk_flags}} volume1.tex
    latexmk {{latexmk_flags}} -g volume2.tex
    latexmk {{latexmk_flags}} -g volume1.tex

# Ecrit build-mode.tex, lu par le preambule. Passer par un fichier plutot que
# par -usepretex est ce qui permet a latexmk de voir le changement de mode.
[private]
mode code:
    @printf '%s\n' '{{code}}' > build-mode.tex

# Brouillon d'un ou plusieurs chapitres d'un meme volume, p. ex.
# `just chapter 5-Detection` ou `just chapter 1-Covariance,2-Distributions`.
# Produit draft-vol1.pdf ou draft-vol2.pdf ; les volumes ne sont pas touches
# (leurs renvois croises restent lus depuis volume1.aux / volume2.aux).
chapter names:
    #!/usr/bin/env bash
    set -euo pipefail
    # Un nom sans / est cherche dans Chapters/; FrontBackmatter/X reste tel quel
    list=$(echo "{{names}}" | tr ',' '\n' \
      | sed 's|^ *||; s| *$||' \
      | awk 'NF { if ($0 !~ "/") $0 = "Chapters/" $0; print }' \
      | paste -sd, -)
    # Volume II : chapitres 1 a 4 de l'etat des lieux et articles reproduits
    vols=$(echo "$list" | tr ',' '\n' \
      | awk '{ print ($0 ~ "^Chapters/[1-4]-" || $0 ~ "Articles$|VolumeII$") ? 2 : 1 }' \
      | sort -u)
    if [ "$(echo "$vols" | wc -l)" -ne 1 ]; then
      echo "chapitres de volumes differents : les compiler separement" >&2; exit 1
    fi
    vol=$vols
    # Cache tikz propre a cette selection: la numerotation des figures
    # externalisees est positionnelle, donc incompatible avec celle du volume.
    slug=$(echo "$list" | tr ',' '\n' | sed 's|.*/||' | paste -sd+ -)
    printf '%s\n' "\\def\\HDRDRAFT{1}\\def\\NOPAPERS{1}\\def\\TIKZPREFIX{ext-tikz/$slug-}\\includeonly{$list}" > build-mode.tex
    # Fichier d'entree propre au brouillon (pas -jobname : le makefile
    # d'externalisation tikz relit \input{<jobname>})
    printf '%s\n' "\\def\\HDRVOLUME{$vol}\\input{dissertation}" > draft-vol$vol.tex
    latexmk {{latexmk_flags}} draft-vol$vol.tex
    if [ -f draft-vol$vol.makefile ]; then make -f draft-vol$vol.makefile; fi
    latexmk {{latexmk_flags}} draft-vol$vol.tex
    printf '\n' > build-mode.tex

# Clean build artifacts
clean:
    latexmk -C volume1.tex
    latexmk -C volume2.tex
    rm -f draft-vol[12].* dissertation.aux dissertation.log dissertation.toc dissertation.figlist dissertation.makefile Chapters/*.aux FrontBackmatter/*.aux
