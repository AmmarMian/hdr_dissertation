"""Dump the pd-rsb runs (Gaussian, K) to plain tables for the PGFPlots variants."""
import sys
from pathlib import Path
import numpy as np
root = Path(sys.argv[1])  # simulations_hdr/results/sonar_pd_snr
runs = {"gauss": "run_20261207/sonar_pd_snr_m64_K256_gaussian_n2000.npz",
        "k": "run_20261207_k/sonar_pd_snr_m64_K256_k_nu0.5_n2000.npz"}
for tag, rel in runs.items():
    d = np.load(root / rel, allow_pickle=True)
    names = d["detector_names"].tolist()
    cols = ["snr"] + [n.replace("-", "") for n in names]
    M = np.column_stack([d["snr_db"]] + [d[f"pd_{n}"] for n in names])
    np.savetxt(Path(__file__).parent / "data" / f"{tag}.dat", M, header=" ".join(cols), comments="", fmt="%.5g")
    print(tag, cols)
