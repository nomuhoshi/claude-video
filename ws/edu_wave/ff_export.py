# 导出 srt + 旁白全文 + 核对表。用法: python3 ff_export.py （需先有 ../render_edu/ff_meta.json）
import json, math
m = json.load(open('../render_edu/ff_meta.json'))
D = json.loads(open('ff_data.js').read().split('=', 1)[1].strip().rstrip(';'))
ts = lambda t: f'{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{min(999, int(round((t%1)*1000))):03d}'
OUT = '/home/claude/'
out = [f'{i}\n{ts(t)} --> {ts(e)}\n{l}\n' for i, ((t, l), e) in enumerate(zip(m['lines'], m['ends']), 1)]
open(OUT + '费米统计历史线-字幕.srt', 'w').write('\n'.join(out))
names = ['镜头1 钩子', '镜头2 德鲁德难题·玻色·泡利', '镜头3 费米 1926.2', '镜头4 狄拉克 1926.8', '镜头5 分布从哪来', '镜头6 泡利·索末菲·费米球', '镜头7 为什么叫费米', '镜头8 总结']
mm = lambda t: f'{int(t//60)}:{int(t%60):02d}'
txt = ['《费米能、费米球，都是费米发明的吗？——费米统计的历史线》字幕全文', '（本片不配音，只有背景音乐；下面就是画面里的硬字幕，逐句对应）', '']
for k, sc in enumerate(m['scenes']):
    txt.append(f'【{names[k]}  {mm(sc["t0"])}–{mm(sc["t0"]+sc["dur"])}】')
    txt += [l for (t, l) in m['lines'] if sc['t0'] <= t < sc['t0'] + sc['dur']]
    txt.append('')
open(OUT + '费米统计历史线-旁白全文.txt', 'w').write('\n'.join(txt))
# ---- 核对：数据派生的事实 ----
ok = []
def chk(n, c): ok.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n)
o = D['orbital']
chk('A 单轨道：权重 1 与 e^{-x}，f=w1/(1+w1)=1/(e^x+1)；x=−2,0,2 → 0.881,0.5,0.119', all(abs(r['f'] - 1 / (math.exp(r['x']) + 1)) < 1e-12 and abs(r['Xi'] - 1 - r['w1']) < 1e-12 for r in o) and [round(r['f'], 3) for r in o] == [.881, .5, .119])
d = D['dist']; i0 = d['x'].index(0.0) if 0.0 in d['x'] else min(range(len(d['x'])), key=lambda i: abs(d['x'][i]))
chk('B FD ≤ 1 ≤ ；FD<MB<BE（x>0）；FD(0)=0.5', max(d['fd']) <= 1 and abs(d['fd'][i0] - .5) < 1e-9 and all(d['fd'][i] < d['mb'][i] < d['be'][i] for i in range(len(d['x'])) if d['x'][i] > .1 and d['be'][i] is not None))
h = D['heat']; t, C = h['t'], h['C']
chk('C 理想费米气体热容：低温 C/(t)→π²/2，高温 C→3/2，T→0 时 C→0（能斯特）', abs(C[0] / t[0] - math.pi ** 2 / 2) < .02 and abs(C[-1] - 1.5) < .03 and C[0] < .05 and all(C[i] < C[i + 1] for i in range(len(C) - 1)))
s = D['sphere']
chk('D 费米球：格点数 ≈ 球体积（1419 vs 1436.8，误差<2%），×2 自旋 = 2838', s['count'] == 1419 and abs(s['count'] - s['vol']) / s['vol'] < .02 and s['N'] == 2 * s['count'])
c = D['cu']
chk('E 铜：T_F≈8.2×10⁴ K，E_F≈7.0 eV，室温电子热容/经典 = (π²/3)(T/T_F) ≈ 1.2%', abs(c['TF'] - 82000) < 1500 and abs(c['EF'] - 7.0) < .1 and abs(c['ratio'] - math.pi ** 2 / 3 * c['t300']) < 1e-9 and abs(c['ratio'] - .012) < .0005)
a = D['anti']; chk('F 反对称波函数：a≠b 时非零，a=b 时恒为 0', a['ab'] > 1 and a['aa'] == 0)
ev = D['events']; chk('G 事件顺序（年份递增）', [e['yr'] for e in ev] == ['1900', '1924', '1925.1', '1926.2', '1926.8', '1927', '1927–28', '1945'])
src = ' '.join(l for _, l in m['lines']); full = open('ff.js').read() + src
chk('H 严禁说法：不说“费米能/费米球由谁命名”，不说费米因统计获诺贝尔奖，不说索末菲发明费米统计', all(k not in full for k in ['命名了费米能', '费米球由', '费米因统计获', '索末菲提出费米', '索末菲发明']))
chk('I 诺贝尔：画面写明 1938 奖是因为中子', '因为中子' in full)
chk('时长 4:00–4:40，帧数', 240 <= m['total'] <= 280 and m['frames'] == math.ceil(m['total'] * 30))
chk('字幕每句 ≤ 30 字', all(len(l) <= 30 for _, l in m['lines']))
print('ALL PASS' if all(ok) else 'SOME FAIL')
