# 《费米能、费米球，都是费米发明的吗？》——全部图表数据由这里精确计算 → ff_data.js (window.FF) + forms_ff.json
import json, math
import numpy as np
from scipy.integrate import quad
from scipy.optimize import brentq
out = {}
# 1. 单个轨道（能量 ε，化学势 μ，x=β(ε-μ)）：两个状态“空”(权重1)与“有一个电子”(权重 e^{-x})；Ξ=1+e^{-x}；占据概率 f=e^{-x}/Ξ=1/(e^x+1)
out['orbital'] = []
for x in (-2.0, 0.0, 2.0):
    w1 = math.exp(-x); Xi = 1 + w1; f = w1 / Xi
    assert abs(f - 1 / (math.exp(x) + 1)) < 1e-15
    out['orbital'].append({'x': x, 'w0': 1.0, 'w1': w1, 'Xi': Xi, 'f': f})
# 玻色：n=0,1,2,... 权重 e^{-n x}（x>0），Σ=1/(1-e^{-x}) → <n>=1/(e^x-1)
for x in (0.5, 1.0, 2.0):
    Z = sum(math.exp(-n * x) for n in range(400)); nb = sum(n * math.exp(-n * x) for n in range(400)) / Z
    assert abs(nb - 1 / (math.exp(x) - 1)) < 1e-9
xs = np.linspace(-6, 6, 241)
out['dist'] = {'x': xs.tolist(), 'fd': (1 / (np.exp(xs) + 1)).tolist(), 'mb': np.exp(-xs).tolist(),
               'be': [(1 / (math.exp(x) - 1)) if x > 0.05 else None for x in xs]}
# 2. 理想费米气体（3D，自由粒子，态密度∝√ε）：C/(N k) 随 t=T/T_F；固定粒子数解 μ
def mu_of_t(t):   # 单位 ε_F=1, k=1
    N = lambda mu: quad(lambda e: math.sqrt(e) / (math.exp(min((e - mu) / t, 700)) + 1), 0, mu + 60 * t + 5)[0] - (2 / 3)
    return brentq(N, -40 * t - 5, 5)
def U_of_t(t):
    mu = mu_of_t(t); return quad(lambda e: e ** 1.5 / (math.exp(min((e - mu) / t, 700)) + 1), 0, mu + 60 * t + 5)[0] * 1.5   # U/N，ε_F=1（N 归一：(2/3)ε^{3/2}→1）
ts = np.concatenate([np.linspace(0.01, 0.3, 30), np.linspace(0.32, 3.0, 55)])
Uv = np.array([U_of_t(t) for t in ts]); h = 1e-4
C = np.array([(U_of_t(t + h) - U_of_t(t - h)) / (2 * h) for t in ts])
out['heat'] = {'t': ts.tolist(), 'C': C.tolist()}
assert abs(C[-1] - 1.5) < 0.05 and abs(C[0] - math.pi ** 2 / 2 * ts[0]) < 0.02      # 高温→3/2，低温→π²/2·t
# 3. 费米球：整数格点 (nx,ny,nz)，|n|≤R；每个格点 2 个自旋
R = 7.0; pts = []
for i in range(-7, 8):
    for j in range(-7, 8):
        for k in range(-7, 8):
            r2 = i * i + j * j + k * k
            if r2 <= R * R: pts.append([i, j, k, math.sqrt(r2)])
pts.sort(key=lambda p: p[3]); out['sphere'] = {'R': R, 'pts': pts, 'count': len(pts), 'vol': 4 / 3 * math.pi * R ** 3, 'N': 2 * len(pts)}
# 4. 铜的数字：E_F=7.00 eV，T_F=8.2×10^4 K（Ashcroft&Mermin 表）；室温电子热容/经典预期 =(π²/3)·T/T_F
TF = 82000.0; t300 = 300 / TF; ratio = math.pi ** 2 / 3 * t300
tt = 0.01; num = (U_of_t(tt + h) - U_of_t(tt - h)) / (2 * h); assert abs(num / 1.5 - math.pi ** 2 / 3 * tt) < 5e-3
out['cu'] = {'TF': TF, 'EF': 7.0, 't300': t300, 'ratio': ratio, 'kT300': 0.025852}
# 5. 反对称波函数：盒中粒子 φ_n(x)=sin(nπx)；ψ(1,2)=φa(1)φb(2)-φb(1)φa(2)；a=b 时处处为 0
rng = np.random.default_rng(3); X = rng.random((2000, 2)); phi = lambda n, x: np.sin(n * np.pi * x)
psi = lambda a, b: phi(a, X[:, 0]) * phi(b, X[:, 1]) - phi(b, X[:, 0]) * phi(a, X[:, 1])
out['anti'] = {'ab': float(np.abs(psi(1, 2)).max()), 'aa': float(np.abs(psi(2, 2)).max())}
assert out['anti']['aa'] < 1e-15 and out['anti']['ab'] > .5
# 6. 历史线（核对过的日期；见 ff_sources.txt）
out['events'] = [
    {'yr': '1900', 'who': '德鲁德', 'what': '金属电子＝经典气体'},
    {'yr': '1924', 'who': '玻色·爱因斯坦', 'what': '玻色统计'},
    {'yr': '1925.1', 'who': '泡利', 'what': '不相容原理'},
    {'yr': '1926.2', 'who': '费米', 'what': '费米统计'},
    {'yr': '1926.8', 'who': '狄拉克', 'what': '独立导出'},
    {'yr': '1927', 'who': '泡利', 'what': '金属顺磁'},
    {'yr': '1927–28', 'who': '索末菲', 'what': '电子热容'},
    {'yr': '1945', 'who': '狄拉克', 'what': '命名 fermion'}]
open('ff_data.js', 'w').write('window.FF=' + json.dumps(out) + ';')
forms = {
  'title': r'\varepsilon_F\ ,\ p_F\ ,\ \text{费米子}',
  'fd': r'f(\varepsilon)=\gd{\dfrac{1}{e^{\beta(\varepsilon-\mu)}+1}}',
  'xi1': r'\Xi_{\text{轨道}}=1+e^{-\beta(\varepsilon-\mu)}',
  'fx': r'f=\dfrac{e^{-\beta(\varepsilon-\mu)}}{1+e^{-\beta(\varepsilon-\mu)}}=\dfrac{1}{e^{\beta(\varepsilon-\mu)}+1}',
  'psi': r'\psi(1,2)=\varphi_a(1)\varphi_b(2)-\varphi_b(1)\varphi_a(2)',
  'psi0': r'a=b\ \Rightarrow\ \psi\equiv 0',
  'cl': r'C=\dfrac32\,Nk_B',
  'cf': r'C\approx\dfrac{\pi^2}{2}\,Nk_B\,\dfrac{T}{T_F}',
  'pF': r'p_F=\hbar\,(3\pi^2 n)^{1/3}\,,\quad \varepsilon_F=\dfrac{p_F^2}{2m}',
  'be': r'n(\varepsilon)=\dfrac{1}{e^{\beta(\varepsilon-\mu)}-1}',
  'nern': r'T\to 0:\ C\to 0',
  'ratio': r'\dfrac{C_{\text{电子}}}{C_{\text{经典}}}=\dfrac{\pi^2}{3}\dfrac{T}{T_F}',
  'fx0': r'f(\varepsilon)\ \xrightarrow{T\to0}\ \begin{cases}1&\varepsilon<\varepsilon_F\\0&\varepsilon>\varepsilon_F\end{cases}',
}
json.dump(forms, open('forms_ff.json', 'w'), ensure_ascii=False, indent=1)
print('sphere', out['sphere']['count'], round(out['sphere']['vol'], 1), 'N', out['sphere']['N'])
print('cu ratio', out['cu']['ratio'], 'C(0.01)/t', C[0] / ts[0], 'C(max t)', C[-1])
print('orbital f', [round(o['f'], 4) for o in out['orbital']], 'anti', out['anti'])
