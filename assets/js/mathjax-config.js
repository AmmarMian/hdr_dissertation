window.MathJax = {
  tex: {inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']],
    processEscapes: true, tags: 'ams', macros: {
 "E": "\\operatorname{\\mathbb{E}}",
 "Moy": "\\operatorname{Moy}",
 "Var": "\\operatorname{Var}",
 "Cov": "\\operatorname{Cov}",
 "Prob": "\\operatorname{\\mathbb{P}}",
 "Tr": "\\operatorname{Tr}",
 "T": "\\class{nt nt0 nt-T}{\\mathrm{T}}",
 "herm": "\\class{nt nt0 nt-herm}{\\mathrm{H}}",
 "conj": [
  "\\class{nt nt-conj}{{#1}^{*}}",
  1
 ],
 "Realp": "\\operatorname{Re}",
 "Imagp": "\\operatorname{Im}",
 "Diag": "\\operatorname{diag}",
 "Cond": "\\operatorname{k}",
 "diff": "\\mathrm{d}",
 "Det": "\\operatorname{det}",
 "inv": [
  "\\class{nt nt-inv}{{#1}^{-1}}",
  1
 ],
 "quadratic": [
  "#1^\\T \\inv{#2} #1 ",
  2
 ],
 "quadraticH": [
  "#1^\\herm \\inv{#2} #1 ",
  2
 ],
 "q": [
  "\\mathcal{q}\\left(#1, #2\\right)",
  2
 ],
 "eqdef": "\\triangleq",
 "intrange": [
  "\\{#1,\\dots,#2\\}",
  2
 ],
 "R": "\\class{nt nt0 nt-R}{\\mathbb{R}}",
 "C": "\\class{nt nt0 nt-C}{\\mathbb{C}}",
 "N": "\\class{nt nt0 nt-N}{\\mathbb{N}}",
 "norm": [
  "\\left\\lVert#1\\right\\rVert",
  1
 ],
 "abs": [
  "\\left\\lvert#1\\right\\rvert",
  1
 ],
 "trace": [
  "\\class{nt nt-trace}{\\Tr\\left\\{#1\\right\\}}",
  1
 ],
 "detect": "\\class{nt nt0 nt-detect}{\\;\\underset{\\hypothesis_0}{\\overset{\\hypothesis_1}{\\gtrless}}\\; \\DetectorTreshold}",
 "mat": [
  "\\boldsymbol{#1}",
  1
 ],
 "vector": [
  "\\boldsymbol{#1}",
  1
 ],
 "bigO": "\\class{nt nt0 nt-bigO}{\\mathcal{O}}",
 "vdim": "d",
 "matrixdimR": "M",
 "matrixdimC": "N",
 "Id": [
  "\\class{nt nt-Id}{\\mat{I}_{#1}}",
  1
 ],
 "Orth": "\\mat{O}",
 "eig": "\\class{nt nt0 nt-eig}{\\lambda}",
 "eigset": "\\class{nt nt0 nt-eigset}{\\Lambda}",
 "frob": "\\class{nt nt0 nt-frob}{\\mathbb{F}}",
 "SPD": [
  "\\class{nt nt-SPD}{\\mathcal{S}_{#1}^{++}}",
  1
 ],
 "HPD": [
  "\\class{nt nt-HPD}{\\mathcal{H}_{#1}^{++}}",
  1
 ],
 "complexform": [
  "\\class{nt nt-complexform}{\\mathcal{M}\\left(#1\\right)}",
  1
 ],
 "Unit": "\\mat{U}",
 "Variable": "\\class{nt nt0 nt-Variable}{\\mathcal{X}}",
 "Variablebis": "\\mathcal{Y}",
 "VariableTer": "\\mathcal{Z}",
 "variable": "X",
 "variablebis": "X",
 "x": "\\class{nt nt0 nt-x}{\\vector{x}}",
 "y": "\\vector{y}",
 "X": "\\class{nt nt0 nt-X}{\\mat{X}}",
 "Xset": "\\class{nt nt0 nt-Xset}{\\mathfrak{X}}",
 "moy": "\\mu",
 "Vmoy": "\\class{nt nt0 nt-Vmoy}{\\mat{\\moy}}",
 "var": "\\sigma^2",
 "std": "\\sigma",
 "texture": "\\class{nt nt0 nt-texture}{\\tau}",
 "MCov": "\\class{nt nt0 nt-MCov}{\\mat{\\Sigma}}",
 "MPCov": "\\class{nt nt0 nt-MPCov}{\\mat{C}}",
 "MErr": "\\mat{P}",
 "MWl": "\\mat{R}",
 "Nobs": "\\class{nt nt0 nt-Nobs}{N}",
 "Ntime": "\\class{nt nt0 nt-Ntime}{T}",
 "Nvar": "\\class{nt nt0 nt-Nvar}{\\vdim}",
 "Niter": "\\class{nt nt0 nt-Niter}{n_{\\mathrm{iter}}}",
 "ivar": "i",
 "ivarbis": "j",
 "iobs": "k",
 "igroup": "t",
 "itime": "\\class{nt nt0 nt-itime}{t}",
 "coefledoitwolf": "\\class{nt nt0 nt-coefledoitwolf}{\\alpha}",
 "targetledoitwolf": "\\class{nt nt0 nt-targetledoitwolf}{\\mat{T}}",
 "hypothesis": "\\class{nt nt0 nt-hypothesis}{\\mathcal{H}}",
 "statistic": "\\Lambda",
 "DetectorStat": "\\class{nt nt0 nt-DetectorStat}{\\hat{\\statistic}}",
 "DetectorTreshold": "\\lambda",
 "Smat": "\\class{nt nt0 nt-Smat}{\\mathbf{S}}",
 "Tyler": "\\class{nt nt0 nt-Tyler}{\\widehat{\\bm{\\mathcal{T}}}}",
 "p": [
  "p_{#1}",
  1
 ],
 "ddp": [
  "\\class{nt nt-ddp}{f_{#1}}",
  1
 ],
 "Universe": "\\class{nt nt0 nt-Universe}{\\Omega}",
 "event": "\\class{nt nt0 nt-event}{\\omega}",
 "param": "\\class{nt nt0 nt-param}{\\theta}",
 "gaussian": "\\class{nt nt0 nt-gaussian}{\\mathcal{N}}",
 "compoundgaussian": "\\class{nt nt0 nt-compoundgaussian}{\\mathcal{CG}}",
 "elliptical": "\\class{nt nt0 nt-elliptical}{\\mathcal{E}}",
 "angular": "\\class{nt nt0 nt-angular}{\\mathcal{AE}}",
 "studentdist": "\\class{nt nt0 nt-studentdist}{\\mathcal{T}}",
 "kdist": "\\class{nt nt0 nt-kdist}{\\mathcal{K}}",
 "gengaussian": "\\class{nt nt0 nt-gengaussian}{\\mathcal{GG}}",
 "gammadist": "\\class{nt nt0 nt-gammadist}{\\mathcal{G}}",
 "chisquared": "\\class{nt nt0 nt-chisquared}{\\chi^2}",
 "uniform": "\\class{nt nt0 nt-uniform}{\\mathcal{U}}",
 "wishart": "\\class{nt nt0 nt-wishart}{\\mathcal{W}}",
 "cgaussian": "\\class{nt nt0 nt-cgaussian}{\\mathcal{CN}}",
 "celliptical": "\\class{nt nt0 nt-celliptical}{\\mathcal{CE}}",
 "ccompoundgaussian": "\\class{nt nt0 nt-ccompoundgaussian}{\\mathcal{CCG}}",
 "cwishart": "\\class{nt nt0 nt-cwishart}{\\mathcal{CW}}",
 "cangular": "\\class{nt nt0 nt-cangular}{\\mathcal{CAG}}",
 "gcgaussian": "\\class{nt nt0 nt-gcgaussian}{\\mathcal{GCN}}",
 "likelihood": "\\class{nt nt0 nt-likelihood}{\\ell}",
 "densgen": "\\class{nt nt0 nt-densgen}{g}",
 "densgenmoment": [
  "\\class{nt nt-densgenmoment}{\\mathfrak{m}_{#1,\\densgen}}",
  1
 ],
 "densgenconst": [
  "\\class{nt nt-densgenconst}{\\mathfrak{c}_{#1,\\densgen}}",
  1
 ],
 "densgenmomentC": [
  "\\tilde{\\mathfrak{m}}_{#1,\\densgen}",
  1
 ],
 "densgenconstC": [
  "\\tilde{\\mathfrak{c}}_{#1,\\densgen}",
  1
 ],
 "sphere": [
  "\\class{nt nt-sphere}{\\mathbb{S}^{#1}}",
  1
 ],
 "csphere": [
  "\\mathbb{CS}^{#1}",
  1
 ],
 "spherearea": [
  "\\class{nt nt-spherearea}{\\mathfrak{s}_{#1}}",
  1
 ],
 "modvar": "\\class{nt nt0 nt-modvar}{\\mathcal{R}}",
 "quadvar": "\\class{nt nt0 nt-quadvar}{\\mathcal{Q}}",
 "dof": "\\class{nt nt0 nt-dof}{\\nu}",
 "MScatter": "\\class{nt nt0 nt-MScatter}{\\mat{S}}",
 "MShape": "\\class{nt nt0 nt-MShape}{\\mat{\\xi}}",
 "weight": "\\class{nt nt0 nt-weight}{u}",
 "Mestim": "\\class{nt nt0 nt-Mestim}{\\tilde{\\MScatter}}",
 "iiter": "\\class{nt nt0 nt-iiter}{n}",
 "vecop": "\\operatorname{vec}",
 "Kmat": "\\class{nt nt0 nt-Kmat}{\\mat{K}}",
 "scorefun": "\\class{nt nt0 nt-scorefun}{\\psi}",
 "loss": "\\class{nt nt0 nt-loss}{\\mathcal{L}}",
 "risk": "\\class{nt nt0 nt-risk}{\\mathcal{R}}",
 "opt": "\\class{nt nt0 nt-opt}{\\star}",
 "HH": "\\class{nt nt0 nt-HH}{\\mathrm{HH}}",
 "VH": "\\class{nt nt0 nt-VH}{\\mathrm{VH}}",
 "HV": "\\class{nt nt0 nt-HV}{\\mathrm{HV}}",
 "VV": "\\class{nt nt0 nt-VV}{\\mathrm{VV}}",
 "Sym": [
  "\\class{nt nt-Sym}{\\mathcal{S}_{#1}}",
  1
 ],
 "Herm": [
  "\\class{nt nt-Herm}{\\mathcal{H}_{#1}}",
  1
 ],
 "SPDdet": [
  "\\class{nt nt-SPDdet}{\\widetilde{\\mathcal{S}}_{#1}^{++}}",
  1
 ],
 "HPDdet": [
  "\\class{nt nt-HPDdet}{\\widetilde{\\mathcal{H}}_{#1}^{++}}",
  1
 ],
 "Rpos": [
  "\\class{nt nt-Rpos}{(\\R_*^+)^{#1}}",
  1
 ],
 "Stiefel": [
  "\\class{nt nt-Stiefel}{\\mathrm{St}(#1,#2)}",
  2
 ],
 "Grassmann": [
  "\\class{nt nt-Grassmann}{\\mathrm{Gr}(#1,#2)}",
  2
 ],
 "Orthgroup": [
  "\\class{nt nt-Orthgroup}{\\mathcal{O}(#1)}",
  1
 ],
 "Unitgroup": [
  "\\class{nt nt-Unitgroup}{\\mathcal{U}(#1)}",
  1
 ],
 "Manifold": "\\class{nt nt0 nt-Manifold}{\\mathcal{M}}",
 "Manifoldbis": "\\mathcal{N}",
 "ambient": "\\class{nt nt0 nt-ambient}{\\mathcal{E}}",
 "Tangent": [
  "\\class{nt nt-Tangent}{\\mathrm{T}_{#1}#2}",
  2
 ],
 "tvec": "\\class{nt nt0 nt-tvec}{\\vector{\\zeta}}",
 "tvecbis": "\\class{nt nt0 nt-tvecbis}{\\vector{\\eta}}",
 "tvecter": "\\vector{\\nu}",
 "metric": [
  "\\left\\langle #1, #2 \\right\\rangle_{#3}",
  3
 ],
 "normriem": [
  "\\left\\lVert #1 \\right\\rVert_{#2}",
  2
 ],
 "projman": "\\class{nt nt0 nt-projman}{\\mathcal{P}}",
 "geod": "\\class{nt nt0 nt-geod}{\\gamma}",
 "totalman": "\\overline{\\Manifold}",
 "Vertspace": [
  "\\mathcal{V}_{#1}",
  1
 ],
 "Horspace": [
  "\\mathcal{H}^{\\mathrm{h}}_{#1}",
  1
 ],
 "projhor": "\\projman^{\\mathrm{h}}",
 "lift": [
  "\\overline{#1}",
  1
 ],
 "SPSD": [
  "\\mathcal{S}^{+}_{#1,#2}",
  2
 ],
 "geodmean": "\\class{nt nt0 nt-geodmean}{\\#}",
 "geodist": "\\class{nt nt0 nt-geodist}{\\delta}",
 "connection": "\\nabla",
 "transport": "\\class{nt nt0 nt-transport}{\\mathcal{T}}",
 "Retr": "\\class{nt nt0 nt-Retr}{\\mathcal{R}}",
 "Fmean": "\\class{nt nt0 nt-Fmean}{\\overline{\\MCov}}",
 "dirderiv": "\\operatorname{\\mathrm{D}}",
 "argmin": "\\operatorname*{arg\\,min}",
 "argmax": "\\operatorname*{arg\\,max}",
 "Rgrad": "\\operatorname{grad}",
 "Rhess": "\\operatorname{Hess}",
 "symop": "\\operatorname{sym}",
 "hermop": "\\operatorname{herm}",
 "expm": "\\operatorname{expm}",
 "logm": "\\operatorname{logm}",
 "Fisher": "\\class{nt nt0 nt-Fisher}{\\mat{F}}",
 "score": "\\class{nt nt0 nt-score}{\\vector{s}}",
 "metriccoefa": "\\class{nt nt0 nt-metriccoefa}{\\alpha_\\densgen}",
 "metriccoefb": "\\class{nt nt0 nt-metriccoefb}{\\beta_\\densgen}",
 "logderiv": "\\class{nt nt0 nt-logderiv}{\\phi}",
 "KL": "\\class{nt nt0 nt-KL}{\\mathrm{KL}}",
 "Nsensor": "\\class{nt nt0 nt-Nsensor}{m}",
 "isensor": "i",
 "Narray": "\\class{nt nt0 nt-Narray}{A}",
 "iarray": "a",
 "Nping": "\\class{nt nt0 nt-Nping}{P}",
 "iping": "p",
 "wavelength": "\\class{nt nt0 nt-wavelength}{\\lambda_0}",
 "doa": "\\class{nt nt0 nt-doa}{\\theta}",
 "z": "\\class{nt nt0 nt-z}{\\vector{z}}",
 "speckle": "\\class{nt nt0 nt-speckle}{\\vector{c}}",
 "amplitude": "\\class{nt nt0 nt-amplitude}{\\alpha}",
 "Vamplitude": "\\class{nt nt0 nt-Vamplitude}{\\vector{\\amplitude}}",
 "steering": "\\class{nt nt0 nt-steering}{\\vector{p}}",
 "steerfull": "\\class{nt nt0 nt-steerfull}{\\vector{s}}",
 "Steermat": "\\class{nt nt0 nt-Steermat}{\\mat{P}}",
 "Steerspace": "\\class{nt nt0 nt-Steerspace}{\\mat{H}}",
 "Nrank": "\\class{nt nt0 nt-Nrank}{r}",
 "projspace": [
  "\\class{nt nt-projspace}{\\mat{\\Pi}_{#1}}",
  1
 ],
 "powerscale": "\\class{nt nt0 nt-powerscale}{\\sigma}",
 "escale": "\\class{nt nt0 nt-escale}{\\widetilde{\\powerscale}}",
 "Scalemat": "\\class{nt nt0 nt-Scalemat}{\\mat{\\Delta}}",
 "paramtest": "\\class{nt nt0 nt-paramtest}{\\vector{\\param}_{\\mathrm{r}}}",
 "paramnuis": "\\class{nt nt0 nt-paramnuis}{\\vector{\\param}_{\\mathrm{s}}}",
 "statGLRT": "\\class{nt nt0 nt-statGLRT}{\\DetectorStat_{\\mathrm{glrt}}}",
 "statRao": "\\class{nt nt0 nt-statRao}{\\DetectorStat_{\\mathrm{rao}}}",
 "statWald": "\\class{nt nt0 nt-statWald}{\\DetectorStat_{\\mathrm{wald}}}",
 "statANMF": "\\class{nt nt0 nt-statANMF}{\\DetectorStat_{\\mathrm{anmf}}}",
 "detname": [
  "\\textsc{#1}",
  1
 ],
 "pfa": "\\class{nt nt0 nt-pfa}{P_{\\mathrm{fa}}}",
 "pdet": "\\class{nt nt0 nt-pdet}{P_{\\mathrm{d}}}",
 "snr": "\\class{nt nt0 nt-snr}{\\mathrm{rsb}}",
 "Kronleft": "\\class{nt nt0 nt-Kronleft}{\\mat{A}}",
 "Kronright": "\\class{nt nt0 nt-Kronright}{\\mat{B}}",
 "obsmat": "\\class{nt nt0 nt-obsmat}{\\mat{M}}",
 "Toep": [
  "\\class{nt nt-Toep}{\\mathrm{Toep}(#1)}",
  1
 ],
 "dimleft": "\\class{nt nt0 nt-dimleft}{a}",
 "dimright": "\\class{nt nt0 nt-dimright}{b}",
 "had": "\\odot",
 "hadinv": [
  "{#1}^{\\had-1}",
  1
 ],
 "ilayer": "\\ell",
 "Nlayer": "L",
 "dlayer": [
  "\\vdim_{#1}",
  1
 ],
 "Wlayer": "\\mat{W}",
 "reeigeps": "\\varepsilon",
 "Covbias": "\\mat{B}",
 "bnnorm": "\\mat{\\Delta}",
 "bnout": "\\mat{\\Omega}",
 "MSoftmax": "\\mat{\\Xi}",
 "Vsoftmax": "\\vector{\\beta}",
 "softmax": "\\operatorname{softmax}",
 "vech": "\\operatorname{vech}",
 "layername": [
  "\\textsc{#1}",
  1
 ],
 "BiMap": "\\layername{bimap}",
 "ReEig": "\\layername{reeig}",
 "LogEig": "\\layername{logeig}",
 "BiRe": "\\layername{bire}",
 "BatchNorm": "\\layername{bn}",
 "CovPool": "\\layername{covpool}",
 "SPDnet": "\\layername{spdnet}",
 "netfun": "f",
 "netparam": "\\vector{\\param}",
 "classlabel": "\\class{nt nt0 nt-classlabel}{y}",
 "Nclass": "\\class{nt nt0 nt-Nclass}{Z}",
 "iclass": "\\class{nt nt0 nt-iclass}{c}",
 "ibatch": "b",
 "Nbatch": "B",
 "lrate": "\\eta",
 "momentum": "\\gamma",
 "err": [
  "\\frac{\\partial #1}{\\partial #2}",
  2
 ],
 "Fmeanglob": "\\Fmean^{\\mathrm{g}}",
 "meanari": "\\mat{A}",
 "meanharm": "\\mat{H}",
 "meanlabel": [
  "\\mathrm{#1}",
  1
 ],
 "Niterm": "\\Niter",
 "imagegpr": "\\mat{I}",
 "Tstack": "\\mat{T}",
 "tensorfeat": "\\mathcal{T}",
 "centermat": "\\bar{\\mat{I}}",
 "Nfilter": "\\vdim",
 "Npix": "\\Nobs",
 "CovPooled": "\\mat{C}",
 "clientset": "\\mathcal{C}",
 "Nclient": "C",
 "iclient": "i",
 "dataclient": "\\mathcal{D}",
 "iround": "t",
 "Nround": "T",
 "selected": "\\mathcal{A}",
 "Nselected": "M",
 "Nepoch": "E",
 "riskloc": "F",
 "Lift": "\\mathsf{L}",
 "polarf": "\\operatorname{uf}",
 "Nmat": "\\class{nt nt0 nt-Nmat}{K}",
 "imat": "\\class{nt nt0 nt-imat}{k}",
 "SCM": "\\class{nt nt0 nt-SCM}{\\widehat{\\MCov}}",
 "Diagpos": [
  "\\class{nt nt-Diagpos}{\\mathcal{D}_{#1}^{++}}",
  1
 ],
 "ones": [
  "\\vector{1}_{#1}",
  1
 ],
 "algname": [
  "\\textsc{#1}",
  1
 ],
 "cratio": "\\class{nt nt0 nt-cratio}{c}",
 "eigvec": "\\class{nt nt0 nt-eigvec}{\\vector{\\eig}}",
 "MPdens": "\\class{nt nt0 nt-MPdens}{f_{\\mathrm{mp}}}",
 "stieltjes": "\\mathsf{m}",
 "Eigmat": "\\class{nt nt0 nt-Eigmat}{\\mat{\\eigset}}",
 "distrmt": "\\class{nt nt0 nt-distrmt}{\\widehat{\\geodist}}",
 "Fmeanrmt": "\\class{nt nt0 nt-Fmeanrmt}{\\Fmean_{\\mathrm{rmt}}}",
 "rmtaux": "\\vector{\\zeta}",
 "cluster": [
  "\\mathsf{C}_{#1}",
  1
 ],
 "Fmeanclass": [
  "\\class{nt nt-Fmeanclass}{\\Fmean^{(#1)}}",
  1
 ],
 "graph": "\\class{nt nt0 nt-graph}{\\mathcal{G}}",
 "vertexset": "\\class{nt nt0 nt-vertexset}{V}",
 "edgeset": "\\class{nt nt0 nt-edgeset}{E}",
 "Precision": "\\class{nt nt0 nt-Precision}{\\mat{\\Theta}}",
 "Laplacian": "\\mat{L}",
 "penfun": "\\class{nt nt0 nt-penfun}{h}",
 "penaltyelem": "\\class{nt nt0 nt-penaltyelem}{\\phi}",
 "regparam": "\\class{nt nt0 nt-regparam}{\\gamma}",
 "Lowrank": "\\class{nt nt0 nt-Lowrank}{\\mat{H}}",
 "Diagpart": "\\class{nt nt0 nt-Diagpart}{\\mat{\\Psi}}",
 "Factormat": "\\class{nt nt0 nt-Factormat}{\\mat{W}}",
 "PSDrank": [
  "\\class{nt nt-PSDrank}{\\mathcal{S}_{#1,#2}^{+}}",
  2
 ],
 "Factorman": [
  "\\class{nt nt-Factorman}{\\mathcal{M}_{#1,#2}}",
  2
 ],
 "modularity": "m",
 "bm": [
  "\\boldsymbol{#1}",
  1
 ],
 "textsc": [
  "{\\small\\text{#1}}",
  1
 ]
}},
  output: {font: 'mathjax-termes', displayOverflow: 'scroll', linebreaks: {inline: true}},
  options: {ignoreHtmlClass: 'nomath', enableEnrichment: false, enableSpeech: false, enableBraille: false, enableExplorer: false},
  startup: {pageReady: function () { return MathJax.startup.defaultPageReady().then(function () { document.dispatchEvent(new Event('mathjax-done')); }); }}
};
