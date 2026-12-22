window.MathJax = {
  tex: {inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']],
    processEscapes: true, tags: 'ams', macros: {
 "E": "\\operatorname{\\mathbb{E}}",
 "Moy": "\\operatorname{Moy}",
 "Var": "\\operatorname{Var}",
 "Cov": "\\operatorname{Cov}",
 "Prob": "\\operatorname{\\mathbb{P}}",
 "Tr": "\\operatorname{Tr}",
 "T": "\\mathrm{T}",
 "herm": "\\mathrm{H}",
 "conj": [
  "{#1}^{*}",
  1
 ],
 "Realp": "\\operatorname{Re}",
 "Imagp": "\\operatorname{Im}",
 "Diag": "\\operatorname{diag}",
 "Cond": "\\operatorname{k}",
 "diff": "\\mathrm{d}",
 "Det": "\\operatorname{det}",
 "inv": [
  "{#1}^{-1}",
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
 "R": "\\mathbb{R}",
 "C": "\\mathbb{C}",
 "N": "\\mathbb{N}",
 "norm": [
  "\\left\\lVert#1\\right\\rVert",
  1
 ],
 "abs": [
  "\\left\\lvert#1\\right\\rvert",
  1
 ],
 "trace": [
  "\\Tr\\left\\{#1\\right\\}",
  1
 ],
 "detect": "\\;\\underset{\\hypothesis_0}{\\overset{\\hypothesis_1}{\\gtrless}}\\; \\DetectorTreshold",
 "mat": [
  "\\boldsymbol{#1}",
  1
 ],
 "vector": [
  "\\boldsymbol{#1}",
  1
 ],
 "bigO": "\\mathcal{O}",
 "vdim": "d",
 "matrixdimR": "M",
 "matrixdimC": "N",
 "Id": [
  "\\mat{I}_{#1}",
  1
 ],
 "Orth": "\\mat{O}",
 "eig": "\\lambda",
 "eigset": "\\Lambda",
 "frob": "\\mathbb{F}",
 "SPD": [
  "\\mathcal{S}_{#1}^{++}",
  1
 ],
 "HPD": [
  "\\mathcal{H}_{#1}^{++}",
  1
 ],
 "complexform": [
  "\\mathcal{M}\\left(#1\\right)",
  1
 ],
 "Unit": "\\mat{U}",
 "Variable": "\\mathcal{X}",
 "Variablebis": "\\mathcal{Y}",
 "VariableTer": "\\mathcal{Z}",
 "variable": "X",
 "variablebis": "X",
 "x": "\\vector{x}",
 "y": "\\vector{y}",
 "X": "\\mat{X}",
 "Xset": "\\mathfrak{X}",
 "moy": "\\mu",
 "Vmoy": "\\mat{\\moy}",
 "var": "\\sigma^2",
 "std": "\\sigma",
 "texture": "\\tau",
 "MCov": "\\mat{\\Sigma}",
 "MPCov": "\\mat{C}",
 "MErr": "\\mat{P}",
 "MWl": "\\mat{R}",
 "Nobs": "N",
 "Ntime": "T",
 "Nvar": "\\vdim",
 "Niter": "n_{\\mathrm{iter}}",
 "ivar": "i",
 "ivarbis": "j",
 "iobs": "k",
 "igroup": "t",
 "itime": "t",
 "coefledoitwolf": "\\alpha",
 "targetledoitwolf": "\\mat{T}",
 "hypothesis": "\\mathcal{H}",
 "statistic": "\\Lambda",
 "DetectorStat": "\\hat{\\statistic}",
 "DetectorTreshold": "\\lambda",
 "Smat": "\\mathbf{S}",
 "Tyler": "\\widehat{\\bm{\\mathcal{T}}}",
 "p": [
  "p_{#1}",
  1
 ],
 "ddp": [
  "f_{#1}",
  1
 ],
 "Universe": "\\Omega",
 "event": "\\omega",
 "param": "\\theta",
 "gaussian": "\\mathcal{N}",
 "compoundgaussian": "\\mathcal{CG}",
 "elliptical": "\\mathcal{E}",
 "angular": "\\mathcal{AE}",
 "studentdist": "\\mathcal{T}",
 "kdist": "\\mathcal{K}",
 "gengaussian": "\\mathcal{GG}",
 "gammadist": "\\mathcal{G}",
 "chisquared": "\\chi^2",
 "uniform": "\\mathcal{U}",
 "wishart": "\\mathcal{W}",
 "cgaussian": "\\mathcal{CN}",
 "celliptical": "\\mathcal{CE}",
 "ccompoundgaussian": "\\mathcal{CCG}",
 "cwishart": "\\mathcal{CW}",
 "cangular": "\\mathcal{CAG}",
 "gcgaussian": "\\mathcal{GCN}",
 "likelihood": "\\ell",
 "densgen": "g",
 "densgenmoment": [
  "\\mathfrak{m}_{#1,\\densgen}",
  1
 ],
 "densgenconst": [
  "\\mathfrak{c}_{#1,\\densgen}",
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
  "\\mathbb{S}^{#1}",
  1
 ],
 "csphere": [
  "\\mathbb{CS}^{#1}",
  1
 ],
 "spherearea": [
  "\\mathfrak{s}_{#1}",
  1
 ],
 "modvar": "\\mathcal{R}",
 "quadvar": "\\mathcal{Q}",
 "dof": "\\nu",
 "MScatter": "\\mat{S}",
 "MShape": "\\mat{\\xi}",
 "weight": "u",
 "Mestim": "\\tilde{\\MScatter}",
 "iiter": "n",
 "vecop": "\\operatorname{vec}",
 "Kmat": "\\mat{K}",
 "scorefun": "\\psi",
 "loss": "\\mathcal{L}",
 "risk": "\\mathcal{R}",
 "opt": "\\star",
 "HH": "\\mathrm{HH}",
 "VH": "\\mathrm{VH}",
 "HV": "\\mathrm{HV}",
 "VV": "\\mathrm{VV}",
 "Sym": [
  "\\mathcal{S}_{#1}",
  1
 ],
 "Herm": [
  "\\mathcal{H}_{#1}",
  1
 ],
 "SPDdet": [
  "\\widetilde{\\mathcal{S}}_{#1}^{++}",
  1
 ],
 "HPDdet": [
  "\\widetilde{\\mathcal{H}}_{#1}^{++}",
  1
 ],
 "Rpos": [
  "(\\R_*^+)^{#1}",
  1
 ],
 "Stiefel": [
  "\\mathrm{St}(#1,#2)",
  2
 ],
 "Grassmann": [
  "\\mathrm{Gr}(#1,#2)",
  2
 ],
 "Orthgroup": [
  "\\mathcal{O}(#1)",
  1
 ],
 "Unitgroup": [
  "\\mathcal{U}(#1)",
  1
 ],
 "Manifold": "\\mathcal{M}",
 "Manifoldbis": "\\mathcal{N}",
 "ambient": "\\mathcal{E}",
 "Tangent": [
  "\\mathrm{T}_{#1}#2",
  2
 ],
 "tvec": "\\vector{\\zeta}",
 "tvecbis": "\\vector{\\eta}",
 "tvecter": "\\vector{\\nu}",
 "metric": [
  "\\left\\langle #1, #2 \\right\\rangle_{#3}",
  3
 ],
 "normriem": [
  "\\left\\lVert #1 \\right\\rVert_{#2}",
  2
 ],
 "projman": "\\mathcal{P}",
 "geod": "\\gamma",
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
 "geodmean": "\\#",
 "geodist": "\\delta",
 "connection": "\\nabla",
 "transport": "\\mathcal{T}",
 "Retr": "\\mathcal{R}",
 "Fmean": "\\overline{\\MCov}",
 "dirderiv": "\\operatorname{\\mathrm{D}}",
 "argmin": "\\operatorname*{arg\\,min}",
 "argmax": "\\operatorname*{arg\\,max}",
 "Rgrad": "\\operatorname{grad}",
 "Rhess": "\\operatorname{Hess}",
 "symop": "\\operatorname{sym}",
 "hermop": "\\operatorname{herm}",
 "expm": "\\operatorname{expm}",
 "logm": "\\operatorname{logm}",
 "Fisher": "\\mat{F}",
 "score": "\\vector{s}",
 "metriccoefa": "\\alpha_\\densgen",
 "metriccoefb": "\\beta_\\densgen",
 "logderiv": "\\phi",
 "KL": "\\mathrm{KL}",
 "Nsensor": "m",
 "isensor": "i",
 "Narray": "A",
 "iarray": "a",
 "Nping": "P",
 "iping": "p",
 "wavelength": "\\lambda_0",
 "doa": "\\theta",
 "z": "\\vector{z}",
 "speckle": "\\vector{c}",
 "amplitude": "\\alpha",
 "Vamplitude": "\\vector{\\amplitude}",
 "steering": "\\vector{p}",
 "steerfull": "\\vector{s}",
 "Steermat": "\\mat{P}",
 "Steerspace": "\\mat{H}",
 "Nrank": "r",
 "projspace": [
  "\\mat{\\Pi}_{#1}",
  1
 ],
 "powerscale": "\\sigma",
 "escale": "\\widetilde{\\powerscale}",
 "Scalemat": "\\mat{\\Delta}",
 "paramtest": "\\vector{\\param}_{\\mathrm{r}}",
 "paramnuis": "\\vector{\\param}_{\\mathrm{s}}",
 "statGLRT": "\\DetectorStat_{\\mathrm{glrt}}",
 "statRao": "\\DetectorStat_{\\mathrm{rao}}",
 "statWald": "\\DetectorStat_{\\mathrm{wald}}",
 "statANMF": "\\DetectorStat_{\\mathrm{anmf}}",
 "detname": [
  "\\textsc{#1}",
  1
 ],
 "pfa": "P_{\\mathrm{fa}}",
 "pdet": "P_{\\mathrm{d}}",
 "snr": "\\mathrm{rsb}",
 "Kronleft": "\\mat{A}",
 "Kronright": "\\mat{B}",
 "obsmat": "\\mat{M}",
 "Toep": [
  "\\mathrm{Toep}(#1)",
  1
 ],
 "dimleft": "a",
 "dimright": "b",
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
 "classlabel": "y",
 "Nclass": "Z",
 "iclass": "c",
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
 "Nmat": "K",
 "imat": "k",
 "SCM": "\\widehat{\\MCov}",
 "Diagpos": [
  "\\mathcal{D}_{#1}^{++}",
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
 "cratio": "c",
 "eigvec": "\\vector{\\eig}",
 "MPdens": "f_{\\mathrm{mp}}",
 "stieltjes": "\\mathsf{m}",
 "Eigmat": "\\mat{\\eigset}",
 "distrmt": "\\widehat{\\geodist}",
 "Fmeanrmt": "\\Fmean_{\\mathrm{rmt}}",
 "rmtaux": "\\vector{\\zeta}",
 "cluster": [
  "\\mathsf{C}_{#1}",
  1
 ],
 "Fmeanclass": [
  "\\Fmean^{(#1)}",
  1
 ],
 "graph": "\\mathcal{G}",
 "vertexset": "V",
 "edgeset": "E",
 "Precision": "\\mat{\\Theta}",
 "Laplacian": "\\mat{L}",
 "penfun": "h",
 "penaltyelem": "\\phi",
 "regparam": "\\gamma",
 "Lowrank": "\\mat{H}",
 "Diagpart": "\\mat{\\Psi}",
 "Factormat": "\\mat{W}",
 "PSDrank": [
  "\\mathcal{S}_{#1,#2}^{+}",
  2
 ],
 "Factorman": [
  "\\mathcal{M}_{#1,#2}",
  2
 ],
 "modularity": "m",
 "bm": [
  "\\boldsymbol{#1}",
  1
 ]
}},
  output: {font: 'mathjax-termes', displayOverflow: 'scroll', linebreaks: {inline: true}},
  options: {ignoreHtmlClass: 'nomath', enableEnrichment: false, enableSpeech: false, enableBraille: false, enableExplorer: false},
  startup: {pageReady: function () { return MathJax.startup.defaultPageReady().then(function () { document.dispatchEvent(new Event('mathjax-done')); }); }}
};
