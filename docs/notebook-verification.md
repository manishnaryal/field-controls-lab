# F5 notebook verification

I executed the local Labbe notebooks in separate working copies with nbclient. The book files were left unchanged. The table counts executed code cells, excluding a setup cell that seeded NumPy and provided an IPython display compatibility alias. Exceptions were collected across the entire run.

| Source notebook | Executed | Exceptions |
| --- | ---: | ---: |
| 01-g-h-filter.ipynb | 52 | 0 |
| 02-Discrete-Bayes.ipynb | 38 | 0 |
| 03-Gaussians.ipynb | 47 | 0 |
| 04-One-Dimensional-Kalman-Filters.ipynb | 38 | 0 |
| 05-Multivariate-Gaussians.ipynb | 49 | 0 |
| 06-Multivariate-Kalman-Filters.ipynb | 61 | 0 |
| 07-Kalman-Filter-Math.ipynb | 21 | 0 |
| 08-Designing-Kalman-Filters.ipynb | 70 | 0 |
| 09-Nonlinear-Filtering.ipynb | 16 | 0 |
| 10-Unscented-Kalman-Filter.ipynb | 59 | 0 |
| 11-Extended-Kalman-Filters.ipynb | 26 | 0 |
| 12-Particle-Filters.ipynb | 32 | 0 |
| 13-Smoothing.ipynb | 11 | 0 |
| 14-Adaptive-Filtering.ipynb | 35 | 1 |
| Appendix-D-HInfinity-Filters.ipynb | 3 | 0 |

The one exception is the mixed-dimension demonstration in notebook 14. FilterPy raises a ValueError when its interacting multiple model estimator receives one two-state and one three-state filter. This demonstrates why models must use compatible states before mixing. The remaining cells ran.

## Execution environment

The run used FilterPy 2.0.0, NumPy 1.26.4, SciPy 1.13.1, Matplotlib 3.9.4, ipykernel 7.4.0, IPython 9.19.1 and nbclient 0.11.0. Working copies used the current Matplotlib grid visibility keyword. For notebook 08, paired measurements were supplied as two-row columns and the kinematic tracker was explicitly initialized for two measurements with a position-selection matrix. These are compatibility changes to the working copies.

The website's numerical experiments are independent TypeScript implementations. The [nonlinear comparison](http://127.0.0.1:3000/library/F5/nonlinear) uses a synthetic scalar experiment with shared observations and separate particle randomness. Its displayed values come from the browser computation. The [offline smoothing exercise](http://127.0.0.1:3000/library/F6/smoothing) provides a forward filter and a Rauch–Tung–Striebel backward pass.
