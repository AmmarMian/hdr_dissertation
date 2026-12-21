# Statistique et apprentissage au colloque GRETSI, 2009–2025

**Question.** La part des communications GRETSI qui relèvent de l'inférence fondée sur un modèle (test, détection, estimation, vraisemblance) a-t-elle baissé, et celle de l'apprentissage a-t-elle monté, entre 2015 et 2025 ?

**Sources** (requêtes du 2026-12-21, voir `donnees/requete.json`).
1. *Source principale* : les actes complets sur `https://gretsi.fr/archives/colloque/<année>`, qui donnent le titre, les auteurs et le résumé de chaque communication. Pages HTML gardées telles quelles dans `donnees/gretsi_html/` (gzip). Éditions tenues : 2009, 2011, 2013, 2015, 2017, 2019, 2022, 2023, 2025. Il n'y a pas eu d'édition en 2021 : Nancy a été reporté à 2022, puis Grenoble a eu lieu en 2023, ce qui ramène le colloque aux années impaires. Total : 2 856 communications, une seule en double (2009). Il manque 48 résumés, que le site remplace par « Pas de résumé disponible » : 12 en 2013, 18 en 2017 et 18 en 2019. Pour ces communications, seul le titre est classé.
2. *Contrôle* : l'API de HAL, `q=conferenceTitle_t:GRETSI`, `fq=producedDateY_i:[2009 TO 2026]`, `fq=docType_s:(COMM OR POSTER)`, champs `title_s, abstract_s, keyword_s`, parcours par `cursorMark`. On obtient 2 003 notices. Après rattachement à une édition et suppression des doublons de titre, il en reste 1 965 (33 doublons ; 5 notices datées de 2010, 2012 ou 2016 sont écartées). Selon l'édition, HAL couvre 52 % à 67 % des actes (titres retrouvés), et les mots-clés manquent souvent (27 notices sur 211 en 2019 en ont).
3. *GDR IASIS* : non traité. Le 2026-12-21, `gdr-iasis.cnrs.fr` ne répondait pas (délai dépassé), et HAL n'a pas de collection IASIS ou ISIS. Je n'ai trouvé aucune liste de membres reproductible.

**Dictionnaires**, fixés avant le comptage (voir `DICTIONNAIRES` dans `etude_gretsi.py`). Ils s'appliquent au titre et au résumé, normalisés : minuscules, accents retirés, tirets et apostrophes remplacés par des espaces. Les suffixes optionnels couvrent les pluriels et les flexions.
- *Statistique* : test(s) d'hypothèse(s) ou statistique(s), statistique de test, Neyman-Pearson, fausse alarme, CFAR, détect-(ion, eur, er…), estimat-(ion, eur…), estimer et ses formes, vraisemblance, likelihood, GLRT, Cramér(-Rao), robuste, robustesse, M-estimateur, Huber, Tyler, bayésien. Le mot « test » seul est exclu, à cause de « jeu de test ».
- *Apprentissage* : apprentissage profond, automatique, statistique, (non, semi, auto) supervisé, par renforcement, de représentation, par transfert, fédéré ; deep learning, machine learning ; réseau(x) de neurones, neuronal ; CNN, U-Net, ResNet ; *transformers* et « architecture, réseau ou modèle transformer » (le verbe « transformer » est exclu) ; attention ; auto-encodeur, GAN, LSTM, réseau récurrent, GNN, perceptron, rétropropagation, algorithmes déroulés (*unrolling*), modèles de diffusion, intelligence artificielle, IA et AI (en majuscules dans le texte d'origine), LLM, modèles de fondation, *fine-tuning*, SVM, forêts aléatoires. Le mot « apprentissage » seul est exclu, à cause de « apprentissage de dictionnaire » et de « base d'apprentissage ».
- *Géométrie riemannienne* : riemannien, variété riemannienne ou différentielle, *manifold*, géodésique, géométrie de l'information, métrique de Fisher, Fisher-Rao, Grassmann, Stiefel, groupe de Lie, espace tangent, géométrie hyperbolique, matrices (symétriques) définies positives.

Pour chaque édition, on calcule la part des communications qui contiennent au moins un terme de la catégorie, avec un intervalle de Wilson à 95 %. Les catégories ne s'excluent pas : une communication peut entrer dans plusieurs.

**Résultats** (`parts.dat`, `figure_parts.pdf`). Part (intervalle de Wilson à 95 %), n = nombre de communications :

| édition | n | statistique | apprentissage | géométrie |
|---|---|---|---|---|
| 2015 | 328 | 56,7 % [51,3 ; 62,0] | 4,3 % [2,6 ; 7,0] | 2,1 % [1,0 ; 4,3] |
| 2017 | 295 | 48,8 % [43,2 ; 54,5] | 7,8 % [5,3 ; 11,4] | 2,0 % [0,9 ; 4,4] |
| 2019 | 298 | 50,0 % [44,4 ; 55,6] | 19,5 % [15,4 ; 24,3] | 2,3 % [1,1 ; 4,8] |
| 2022 | 335 | 42,1 % [36,9 ; 47,4] | 33,7 % [28,9 ; 39,0] | 4,2 % [2,5 ; 6,9] |
| 2023 | 319 | 49,2 % [43,8 ; 54,7] | 36,7 % [31,6 ; 42,1] | 3,1 % [1,7 ; 5,7] |
| 2025 | 304 | 43,4 % [38,0 ; 49,0] | 41,4 % [36,0 ; 47,1] | 1,6 % [0,7 ; 3,8] |

De 2009 à 2015, la part apprentissage reste entre 2,6 % et 5,3 %. Elle décolle en 2019 et est multipliée par près de dix entre 2015 et 2025. La part statistique baisse moins nettement : de 56,7 % à 43,4 %, avec des intervalles disjoints, mais le recul n'est pas monotone (49,2 % en 2023). Les deux vocabulaires cohabitent de plus en plus souvent : 4 communications contiennent les deux en 2015, 45 en 2025. Sur les notices HAL, avec les mots-clés en plus, la tendance est la même (apprentissage : 4,5 % en 2015, 44,2 % [37,5 ; 51,2] en 2025). Avec un dictionnaire statistique strict, sans « détection », « estimation » ni « robuste », la part passe de 20,4 % [16,4 ; 25,1] en 2015 à 13,5 % [10,1 ; 17,8] en 2025. Cette variante a été ajoutée *après* le contrôle manuel : c'est une analyse de sensibilité, pas un résultat préenregistré.

**Contrôle manuel** (`controle_manuel.csv`). On a tiré 50 communications de 2015 à 2025 (graine 20261221) et on les a classées à la lecture du titre et du résumé, sans voir les étiquettes automatiques. Le critère était le suivant : la méthode statistique, ou l'apprentissage, est-elle au centre du travail ? Une simple mention ne suffit pas. Ce classement a été fait par l'agent qui a écrit le script (Claude), pas par un expert humain. 7 cas sont marqués douteux. Il faudrait qu'un humain le relise.
- Apprentissage : accord de 92 % [81 ; 97], κ = 0,78. 1 faux positif (un réseau cité comme simple outil) et 3 faux négatifs (apprentissage contrastif, méthodes à noyaux, Faster-RCNN).
- Statistique : accord de 76 % [63 ; 86], κ = 0,53. 9 faux positifs, presque tous dus à « détection » ou « estimation » pris au sens courant (détection d'objets par CNN, détection de communautés, estimation de qualité). 3 faux négatifs (filtre particulaire, MCMC, densités sur groupes de Lie). La variante stricte donne 82 %, κ = 0,61.
- Géométrie : accord de 50 sur 50, mais avec seulement 3 cas positifs.

Le dictionnaire statistique surestime donc la part statistique d’environ 30 % en niveau (27 positifs automatiques contre 21 manuels). Le dictionnaire apprentissage la sous-estime légèrement.

**Limites.**
1. Les termes sont ambigus. « Détection » et « estimation » relèvent aussi du vocabulaire courant et de la vision par ordinateur, et la montée de la détection par réseaux de neurones gonfle la part statistique après 2019. « Réseau » est exclu seul (réseaux de capteurs, réseaux de communication), et « apprentissage » aussi (apprentissage de dictionnaire).
2. Le résumé est la seule source : pas de texte intégral, et pas de mots-clés dans les actes. Il manque les résumés de 2013, 2017 et 2019 cités plus haut.
3. Le corpus se limite au GRETSI, un colloque francophone et généraliste (signal, image, communications). Rien ne dit qu'il reflète les revues ni la production des laboratoires du GDR.
4. Le contrôle manuel est petit (50 communications), il est fait par une machine, et il n'y a qu'un seul annotateur.
5. Le site gretsi.fr peut être modifié. Les pages HTML téléchargées sont gardées pour pouvoir rejouer l'analyse.

**Rejouer.** `uv run etude_gretsi.py analyser` recalcule tout à partir de `donnees/`. `telecharger` refait les requêtes et écrase les données.
