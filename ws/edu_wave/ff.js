// 《费米能、费米球，都是费米发明的吗？》——费米统计的历史线。无配音，背景音乐 + 硬字幕。数据全部来自 ff_data.py（window.FF）。
const GOLD = '#FFD43B', BLUE = '#5EC8FF', GRN = '#5EE0A8', PUR = '#B48CFF', ORG = '#F59E0B', GRY = '#8597B0';
const FF = window.FF;
const PCOL = [GRY, ORG, BLUE, GOLD, GRN, BLUE, PUR, GRN];            // 每个事件的人物色：德鲁德/玻色爱因斯坦/泡利/费米/狄拉克/泡利/索末菲/狄拉克
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const mix = (a, b, f) => a + (b - a) * f;
const hash = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function tx(g, s, x, y, size, col, a = 1, o = {}) { txt(g, s, x, y, Object.assign({ size, col, a, w: 700, al: 'center' }, o)); }
function box(g, x, y, w, h, col, a = 1, dash = false, lw = 3.5, fill = null) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = lw; if (dash) g.setLineDash([16, 8]);
  g.beginPath(); g.roundRect(x, y, w, h, 18); if (fill) { g.fillStyle = fill; g.fill(); } g.stroke(); g.restore();
}
function ring(g, cx, cy, r, col, lw, a) { if (r <= 0 || a <= 0) return; g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.restore(); }
function P3(x, y, z, cx, cy, s, th, ph) {
  const x1 = x * Math.cos(th) + z * Math.sin(th), z1 = -x * Math.sin(th) + z * Math.cos(th);
  return [cx + s * x1, cy - s * (y * Math.cos(ph) - z1 * Math.sin(ph)), y * Math.sin(ph) + z1 * Math.cos(ph)];
}
const interp = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; let lo = 0, hi = xs.length - 1; if (x >= xs[hi]) return ys[hi]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; } return mix(ys[lo], ys[hi], (x - xs[lo]) / (xs[hi] - xs[lo])); };
// 顶部历史线：8 个事件，cur 为当前高亮，之前的点亮，之后的暗
const EV = FF.events, EX = i => 190 + i * 215;
function strip(g, cur, a = 1) {
  line(g, 100, 100, 1820, 100, C.axis, 2, null, a * .5);
  EV.forEach((e, i) => { const x = EX(i), col = PCOL[i], on = i <= cur, hi = i === cur;
    dot(g, x, 100, hi ? 13 : 8, col, a * (on ? 1 : .25), hi ? 16 : 0);
    tx(g, e.yr, x, 62, hi ? 34 : 26, hi ? col : C.mute, a * (on ? 1 : .4), { serif: true, w: hi ? 800 : 600 });
    tx(g, e.who, x, 140, hi ? 30 : 24, col, a * (on ? (hi ? 1 : .65) : .28), { w: hi ? 800 : 600 }); });
}
const S = [];
// ===================== 1 钩子：费米球 =====================
{
  const sp = FF.sphere, R = sp.R, cx = 960, cy = 690, sc = 38;
  S.push({ target: 20, lead: 1.0, tail: .6,
    lines: ['费米能、费米球、费米子——', '全都带着“费米”的名字。', '它们，都是费米做的吗？', '答案是：一部分是，一部分不是。', '我们沿着时间线，一步步看。'],
    cues: [[s => s.L[3], 'ding']],
    draw(g, lt, s) {
      tx(g, '费米能、费米球，都是费米发明的吗？', W / 2, 150, 84, C.ink, 1, { w: 900, glow: 'rgba(94,200,255,.25)' });
      const th = .5 + lt * .35, ph = .45;
      const pts = sp.pts.map((p, i) => [P3(p[0], p[1], p[2], cx, cy, sc, th, ph), p[3], i]).sort((a, b) => a[0][2] - b[0][2]);
      pts.forEach(([[X, Y], r, i]) => { const f = r / R, col = f > .88 ? GOLD : (f > .6 ? '#7FD6FF' : '#3B82F6'); dot(g, X, Y, 5.2, col, seg(lt, .2 + (r / R) * 1.6, .35) * (.35 + .65 * f), f > .88 ? 6 : 0); });
      const a0 = seg(lt, s.L[0] + .2, .6), a1 = seg(lt, s.L[0] + 1.4, .6), a2 = seg(lt, s.L[0] + 2.6, .6);
      tx(g, '费米球', 520, 590, 52, BLUE, a0, { w: 800 }); arrow(g, 640, 600, 760, 650, BLUE, 3.5, 14, a0);
      tx(g, '费米能 ε_F', 1480, 540, 52, GOLD, a1, { w: 800 }); arrow(g, 1330, 560, 1190, 640, GOLD, 3.5, 14, a1);
      tx(g, '费米子', 1480, 840, 52, GRN, a2, { w: 800 });
      const a3 = seg(lt, s.L[3], .7); tx(g, '一部分是，一部分不是', W / 2, 262, 60, GOLD, a3, { w: 900, glow: 'rgba(255,212,59,.4)' });
      const a2q = seg(lt, s.L[2], .5) * (1 - a3); tx(g, '？', W / 2, 262, 80, C.mute, a2q);
    } });
}
// ===================== 2 德鲁德的难题 + 玻色 + 泡利 =====================
{
  const ratio = FF.cu.ratio;
  S.push({ target: 38, lead: 0.8, tail: .6,
    lines: ['先回到 1900 年。德鲁德把金属里的电子，', '当成一团经典气体。', '按经典理论，每个电子带来 3/2 k_B 的热容，', '可实验里，电子几乎没有贡献。', '1924 年，玻色和爱因斯坦给出了玻色统计，', '可它描述的是另一类粒子。', '1925 年初，泡利给出关键线索：', '每个状态，最多放一个电子。'],
    cues: [[s => s.L[3], 'ding'], [s => s.L[7], 'ding']],
    draw(g, lt, s) {
      const L = s.L, cur = lt < L[4] ? 0 : (lt < L[6] ? 1 : 2); strip(g, cur, seg(lt, .1, .5));
      const pA = 1 - seg(lt, L[4] - .1, .5), pB = seg(lt, L[4] + .1, .6);
      if (pA > 0) {
        g.save(); g.globalAlpha *= pA;
        const a0 = seg(lt, .3, .6); box(g, 120, 280, 760, 520, GRY, a0, false, 4, rgba(GRY, .08)); tx(g, '金属：电子 ≈ 经典气体（德鲁德 1900）', 500, 250, 34, C.ink, a0);
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) dot(g, 220 + i * 120, 360 + j * 120, 9, 'rgba(133,151,176,.5)', a0);
        for (let k = 0; k < 36; k++) { const x = 160 + 680 * (.5 + .5 * Math.sin(lt * (1.1 + hash(k) * 1.6) + k * 2.3)), y = 320 + 440 * (.5 + .5 * Math.sin(lt * (.9 + hash(k + 50) * 1.7) + k * 1.1)); dot(g, x, y, 7, BLUE, a0 * seg(lt, .4 + k * .03, .3), 8); }
        const a2 = seg(lt, L[2], .6), a3 = seg(lt, L[3], .6), BH = 380, BY = 840;
        tx(g, '每个电子的热容', 1330, 250, 34, C.ink, a2); line(g, 1020, BY, 1700, BY, C.axis, 3, null, a2);
        const h1 = BH * seg(lt, L[2] + .3, .8); g.save(); g.globalAlpha *= a2; g.fillStyle = rgba(ORG, .85); g.beginPath(); g.roundRect(1100, BY - h1, 190, h1, 8); g.fill(); g.restore(); tx(g, '经典预期 3/2 k_B', 1195, BY + 40, 30, ORG, a2);
        const h2 = Math.max(4, BH * ratio) * seg(lt, L[3] + .2, .8); g.save(); g.globalAlpha *= a3; g.fillStyle = rgba(BLUE, .9); g.beginPath(); g.roundRect(1430, BY - h2, 190, h2, 4); g.fill(); g.restore();
        tx(g, '实测：只有 ≈ 1%', 1525, BY + 40, 30, BLUE, a3); tx(g, '（铜，室温）', 1525, BY - 40 - h2, 28, C.mute, a3); tx(g, '？？', 1525, BY - 90 - h2, 54, C.red, a3, { w: 900 });
        g.restore();
      }
      if (pB > 0) {
        g.save(); g.globalAlpha *= pB;
        const bx = i => 400 + i * 300, BY = 450, BW = 220, BHt = 170;
        const rowTop = (lt < L[6]) ? 1 : 0;
        tx(g, '玻色统计：同一个状态可以挤很多个', 960, 290, 38, ORG, seg(lt, L[4], .6));
        const nb = [5, 0, 3, 1]; for (let i = 0; i < 4; i++) { box(g, bx(i) - BW / 2, BY - BHt / 2, BW, BHt, ORG, seg(lt, L[4], .6), false, 3.5, rgba(ORG, .08)); for (let k = 0; k < nb[i]; k++) dot(g, bx(i) - 70 + (k % 3) * 70, BY - 35 + Math.floor(k / 3) * 70, 17, ORG, seg(lt, L[4] + .4 + (i * 2 + k) * .12, .3), 10); }
        const a6 = seg(lt, L[6], .6), BY2 = 720; tx(g, '泡利原理：每个状态，最多一个', 960, 590, 38, BLUE, a6);
        const nf = [1, 1, 0, 1]; for (let i = 0; i < 4; i++) { box(g, bx(i) - BW / 2, BY2 - BHt / 2, BW, BHt, BLUE, a6, false, 3.5, rgba(BLUE, .08)); if (nf[i]) dot(g, bx(i), BY2, 22, BLUE, a6 * seg(lt, L[6] + .5 + i * .2, .3), 12); }
        // 第二个电子想挤进第 1 个状态，被弹回
        const a7 = seg(lt, L[7], .5), per = ((lt - L[7]) % 2.4 + 2.4) % 2.4, u = per < 1.0 ? per / 1.0 : (per < 1.6 ? 1 - (per - 1.0) / .6 : 0);
        if (a7 > 0) { const ex = bx(0) + 170 - (170 - 40) * ease(Math.min(1, u * 1.0)), ey = BY2 - 120 + 70 * ease(Math.min(1, u)); dot(g, ex, ey, 22, BLUE, a7, 12); if (per > .9 && per < 1.9) tx(g, '✗', bx(0), BY2 - 5, 70, C.red, a7 * Math.min(1, (per - .9) * 4), { w: 900 }); }
        g.restore();
      }
    } });
}
// ===================== 3 费米 1926.2.7 =====================
{
  const H = FF.heat, X0 = 860, X1 = 1780, YB = 860, ys = 300, xmax = 3.0, sx = (X1 - X0) / xmax;
  S.push({ target: 36, lead: 0.8, tail: .6,
    lines: ['1926 年 2 月 7 日，在罗马的林琴科学院，', '费米报告了一篇论文：', '把泡利原理搬到理想气体上。', '他的动机，不是金属，而是热力学第三定律：', '温度趋于零时，气体的热容也必须趋于零。', '经典气体的热容是常数 3/2 k_B，做不到。', '按费米的规则一算：热容真的往零走。'],
    cues: [[s => s.L[5] + 1, 'ding']],
    draw(g, lt, s) {
      const L = s.L; strip(g, 3, seg(lt, .1, .5));
      const a0 = seg(lt, .3, .6), a1 = seg(lt, L[1], .6), a3 = seg(lt, L[3], .6), a4 = seg(lt, L[4], .6);
      tx(g, '1926 · 2 · 7', 440, 290, 84, GOLD, a0, { w: 900, serif: true, glow: 'rgba(255,212,59,.3)' }); tx(g, '罗马 · 林琴科学院', 440, 375, 40, C.ink, a0);
      tx(g, '费米：理想气体的量子化', 440, 445, 36, C.mute, a1); tx(g, '每个量子态，最多一个分子', 440, 500, 36, BLUE, seg(lt, L[2], .6), { w: 800 });
      box(g, 90, 560, 700, 130, GOLD, a3, false, 4, 'rgba(255,212,59,.07)'); tx(g, '动机：热力学第三定律', 440, 602, 34, GOLD, a3); fm(g, 'nern', 440, 652, 48, { a: a4, al: 'center', p: seg(lt, L[4] + .2, 1) });
      fm(g, 'cl', 300, 770, 54, { a: seg(lt, L[5], .6), al: 'center' }); fm(g, 'cf', 440, 880, 52, { a: seg(lt, L[6] + 1.2, .6), al: 'center', p: seg(lt, L[6] + 1.2, 1.2) });
      // 图：C/(N k_B) 随 T/T_F（真实数值积分）
      const ac = seg(lt, L[4] + .5, .7);
      arrow(g, X0 - 10, YB, X1 + 30, YB, C.axis, 3, 14, ac); arrow(g, X0, YB + 10, X0, YB - 520, C.axis, 3, 14, ac); tx(g, 'T / T_F', X1 - 20, YB + 44, 32, C.ink, ac, { serif: true }); tx(g, 'C / (N k_B)', X0 + 120, YB - 540, 32, C.ink, ac, { serif: true });
      [0, 1, 2, 3].forEach(t => { line(g, X0 + t * sx, YB, X0 + t * sx, YB + 8, C.axis, 2, null, ac); tx(g, '' + t, X0 + t * sx, YB + 28, 24, C.mute, ac, { serif: true }); }); [0.5, 1, 1.5].forEach(v => { line(g, X0 - 8, YB - v * ys, X0, YB - v * ys, C.axis, 2, null, ac); tx(g, '' + v, X0 - 34, YB - v * ys, 24, C.mute, ac, { serif: true }); });
      const acl = seg(lt, L[5], .6); line(g, X0, YB - 1.5 * ys, X1, YB - 1.5 * ys, ORG, 4, [14, 9], acl); tx(g, '经典：3/2（常数）', X0 + 190, YB - 1.5 * ys - 30, 32, ORG, acl);
      const p = seg(lt, L[6], 2.6); curve(g, X => interp(H.t, H.C, (X - X0) / sx) * -ys + YB, X0 + 1, X0 + (X1 - X0) * p, GOLD, 6, p > 0 ? 1 : 0, null, 3);
      const alow = seg(lt, L[6] + 2.0, .8); curve(g, X => YB - (Math.PI ** 2 / 2) * ((X - X0) / sx) * ys, X0 + 1, X0 + .29 * sx, '#FFFFFF', 3.5, alow * .9, [8, 7], 3); tx(g, '低温：∝ T', X0 + 160, YB - 250, 30, '#FFFFFF', alow, { al: 'left' });
      tx(g, '费米气体', X0 + 2.0 * sx, YB - interp(H.t, H.C, 2.0) * ys + 70, 36, GOLD, seg(lt, L[6] + 1.6, .6), { w: 800 });
    } });
}
// ===================== 4 狄拉克 =====================
{
  S.push({ target: 34, lead: 0.8, tail: .6,
    lines: ['同年 8 月，狄拉克走了另一条路：', '用量子力学的反对称波函数。', '两个电子交换位置，波函数变号；', '若它们处在同一个状态，波函数恒等于零。', '结论和费米一样，所以叫费米–狄拉克统计。', '福勒马上用它算白矮星，泡利也简化了计算。'],
    cues: [[s => s.L[3] + .6, 'ding']],
    draw(g, lt, s) {
      const L = s.L; strip(g, 4, seg(lt, .1, .5));
      tx(g, '1926 · 8 · 26', 480, 290, 70, GRN, seg(lt, .3, .6), { w: 900, serif: true }); tx(g, '狄拉克的论文由福勒提交皇家学会', 480, 360, 30, C.mute, seg(lt, .5, .6));
      fm(g, 'psi', 480, 480, 40, { a: seg(lt, L[1], .6), al: 'center', p: seg(lt, L[1] + .2, 1.3) });
      fm(g, 'psi0', 480, 640, 64, { a: seg(lt, L[3], .6), al: 'center', p: seg(lt, L[3] + .2, 1) });
      const an = seg(lt, L[3] + 1.2, .6); tx(g, `数值检验：a≠b 时 max|ψ| = ${FF.anti.ab.toFixed(2)}；a=b 时 = ${FF.anti.aa.toFixed(1)}`, 480, 760, 28, C.mute, an);
      // 右：两个电子交换
      const cx = 1330, cy = 520, a2 = seg(lt, L[2], .6), per = ((lt - L[2]) % 4.0 + 4.0) % 4.0, u = per < 1.6 ? ease(per / 1.6) : (per < 2.4 ? 1 : (per < 4.0 ? 1 - ease((per - 2.4) / 1.6) : 0));
      const A = [cx - 200, cy], B = [cx + 200, cy], x1 = mix(A[0], B[0], u), x2 = mix(B[0], A[0], u), up = 90 * Math.sin(Math.PI * u);
      box(g, A[0] - 70, cy - 70, 140, 140, GRN, a2, false, 3, rgba(GRN, .07)); box(g, B[0] - 70, cy - 70, 140, 140, GRN, a2, false, 3, rgba(GRN, .07)); tx(g, '状态 a', A[0], cy + 110, 30, GRN, a2); tx(g, '状态 b', B[0], cy + 110, 30, GRN, a2);
      dot(g, x1, cy - up, 24, BLUE, a2, 12); dot(g, x2, cy + up, 24, GOLD, a2, 12); tx(g, '1', x1, cy - up - 1, 26, '#0B1322', a2, { w: 900 }); tx(g, '2', x2, cy + up - 1, 26, '#0B1322', a2, { w: 900 });
      const sgn = (per > 0.8 && per < 3.2) ? '−ψ' : '+ψ'; tx(g, '波函数 ' + sgn, cx, cy - 190, 52, sgn === '−ψ' ? C.red : C.green, a2, { w: 900, serif: true });
      const a5 = seg(lt, L[5], .6); pill(g, '福勒：白矮星', 1130, 800, GRN, { size: 34, al: 'center', a: a5 }); pill(g, '泡利：简化计算（巨正则）', 1560, 800, BLUE, { size: 34, al: 'center', a: a5 });
    } });
}
// ===================== 5 这个分布从哪来 =====================
{
  const ob = FF.orbital, PX = [150, 700, 1250], PW = 520;
  S.push({ target: 36, lead: 0.8, tail: .6,
    lines: ['这条统计，到底长什么样？', '拿一个轨道：只有两种状态，空，或有一个电子。', '权重分别是 1 和 e^(−β(ε−μ))，', '和上一集的权重 e^(−β(E−μN)) 是同一套。', '权重除以总和 Ξ，才是概率：', '占据概率 f = 1/(e^(β(ε−μ)) + 1)。', '这就是费米–狄拉克分布，值得背下来。'],
    cues: [[s => s.L[5], 'ding']],
    draw(g, lt, s) {
      const L = s.L; strip(g, 4, seg(lt, .1, .5));
      const a1 = seg(lt, L[1], .6), a2 = seg(lt, L[2], .6), a4 = seg(lt, L[4], .6);
      ob.forEach((o, i) => {
        const x0 = PX[i], ya = 220, yb = 560; box(g, x0, ya, PW, yb - ya, GRY, a1, false, 2.5, 'rgba(255,255,255,.03)');
        tx(g, `ε − μ = ${o.x > 0 ? '+' : (o.x < 0 ? '−' : '')}${Math.abs(o.x)} kT`, x0 + PW / 2, ya + 34, 30, C.ink, a1, { serif: true });
        const bw = 120, base = yb - 70, sc = 20; const h0 = o.w0 * sc * seg(lt, L[2], .8), h1 = o.w1 * sc * seg(lt, L[2] + .3, .8);
        g.save(); g.globalAlpha *= a2; g.fillStyle = rgba(GRY, .85); g.beginPath(); g.roundRect(x0 + 90, base - h0, bw, h0, 6); g.fill(); g.fillStyle = rgba(BLUE, .85); g.beginPath(); g.roundRect(x0 + 290, base - h1, bw, h1, 6); g.fill(); g.restore();
        tx(g, '空', x0 + 150, base + 30, 28, C.mute, a2); tx(g, '1 个电子', x0 + 350, base + 30, 28, BLUE, a2);
        tx(g, '1', x0 + 150, base - h0 - 24, 30, C.ink, a2, { serif: true }); tx(g, o.w1.toFixed(2), x0 + 350, base - h1 - 24, 30, BLUE, a2, { serif: true, w: 800 });
        tx(g, `f = ${(o.w1).toFixed(2)} / ${(o.Xi).toFixed(2)} = ${o.f.toFixed(2)}`, x0 + PW / 2, yb + 42, 36, GOLD, a4 * seg(lt, L[4] + .3 + i * .35, .5), { w: 800, serif: true });
      });
      fm(g, 'xi1', 480, 790, 52, { a: a4, al: 'center', p: seg(lt, L[4] + .1, 1) });
      const a5 = seg(lt, L[5], .6); box(g, 900, 680, 880, 170, GOLD, a5, false, 4, 'rgba(255,212,59,.08)'); fm(g, 'fd', 1340, 768, 64, { a: a5, al: 'center', p: seg(lt, L[5] + .2, 1.2) });
      const a6 = seg(lt, L[6], .6); pill(g, '值得背', 1660, 680, GOLD, { size: 34, al: 'center', a: a6 }); tx(g, '低能量 ε<μ：f→1；高能量 ε>μ：f→0', 1340, 905, 34, C.mute, a6);
    } });
}
// ===================== 6 金属：泡利、索末菲；费米球 =====================
{
  const sp = FF.sphere, R = sp.R, cx = 620, cy = 600, sc = 40, cu = FF.cu;
  S.push({ target: 46, lead: 0.8, tail: .6,
    lines: ['1927 年初，泡利先把它用到金属电子，', '解释了金属的顺磁性。', '索末菲看到泡利的校样，意识到热容难题也能解决。', '1927 年 9 月在科莫会议报告，1928 年发表。', '绝对零度下，电子一层一层往上填，', '填成一个球——费米球；球面的能量，就是费米能。', '室温下，只有球面附近的一薄层电子能动。', '铜的热容只剩经典预期的 1% 左右，终于对上了。'],
    cues: [[s => s.L[4], 'ding'], [s => s.L[7], 'ding']],
    draw(g, lt, s) {
      const L = s.L, cur = lt < L[2] ? 5 : 6; strip(g, cur, seg(lt, .1, .5));
      const pA = 1 - seg(lt, L[4] - .2, .5);
      if (pA > 0) {
        g.save(); g.globalAlpha *= pA;
        const a0 = seg(lt, .3, .6), a2 = seg(lt, L[2], .6);
        box(g, 200, 300, 700, 420, BLUE, a0, false, 4, rgba(BLUE, .07)); tx(g, '泡利', 550, 350, 46, BLUE, a0, { w: 800 }); tx(g, '1927 · 金属电子的顺磁性', 550, 420, 34, C.ink, a0); tx(g, '最早把费米–狄拉克统计用到金属电子', 550, 480, 28, C.mute, a0);
        box(g, 1020, 300, 700, 420, PUR, a2, false, 4, rgba(PUR, .07)); tx(g, '索末菲', 1370, 350, 46, PUR, a2, { w: 800 }); tx(g, '1927–28 · 电子的热容', 1370, 420, 34, C.ink, a2); tx(g, '科莫会议（1927.9）→ 论文（1928）', 1370, 480, 28, C.mute, a2);
        fm(g, 'ratio', 1370, 610, 50, { a: seg(lt, L[3], .6), al: 'center', p: seg(lt, L[3] + .2, 1) });
        g.restore();
      }
      const pB = seg(lt, L[4] - .1, .6);
      if (pB > 0) {
        g.save(); g.globalAlpha *= pB;
        const th = .5 + lt * .3, ph = .45, tfill = Math.min(1, Math.max(0, (lt - L[4] - .3) / 4.5)), nfill = Math.floor(tfill * sp.count);
        const pts = sp.pts.slice(0, Math.max(1, nfill)).map((p, i) => [P3(p[0], p[1], p[2], cx, cy, sc, th, ph), p[3]]).sort((a, b) => a[0][2] - b[0][2]);
        const hi = seg(lt, L[5], .8);
        pts.forEach(([[X, Y], r]) => { const f = r / R, surf = f > .88; dot(g, X, Y, 5.2, surf ? mix2(GOLD, '#FFFFFF', hi * .3) : (f > .6 ? '#7FD6FF' : '#3B82F6'), (.4 + .6 * f) * (surf ? 1 : 1 - .5 * hi), surf ? 6 * hi : 0); });
        tx(g, `已填 ${nfill} 个态 × 2（自旋）= ${nfill * 2} 个电子`, cx, 935, 28, C.mute, seg(lt, L[4] + .2, .5));
        if (hi > 0) { tx(g, '费米球', 300, 360, 50, BLUE, hi, { w: 800 }); tx(g, '费米能 ε_F', 1020, 480, 46, GOLD, hi, { w: 800 }); arrow(g, 930, 500, 830, 560, GOLD, 3.5, 14, hi); }
        fm(g, 'pF', 1430, 280, 46, { a: seg(lt, L[5] + .8, .6), al: 'center', p: seg(lt, L[5] + .8, 1.2) });
        // 右：f(ε) 在 ε_F 附近的模糊（宽度放大 20 倍）
        const a6 = seg(lt, L[6], .6), FX0 = 1180, FX1 = 1780, FY0 = 640, FY1 = 400;
        if (a6 > 0) {
          tx(g, 'f(ε)：T = 0 的台阶 vs 室温（铜）', 1480, 345, 28, C.mute, a6); arrow(g, FX0 - 10, FY0, FX1 + 20, FY0, C.axis, 3, 12, a6); arrow(g, FX0, FY0 + 6, FX0, FY1 - 30, C.axis, 3, 12, a6); tx(g, 'ε / ε_F', FX1 - 10, FY0 + 34, 26, C.ink, a6, { serif: true });
          const ex = e => FX0 + (e - .6) / .8 * (FX1 - FX0), fy = (e, t) => FY0 - (FY0 - FY1) * (1 / (Math.exp(Math.min(700, (e - 1) / t)) + 1));
          curve(g, X => { const e = .6 + (X - FX0) / (FX1 - FX0) * .8; return fy(e, 1e-4); }, FX0 + 1, FX1, '#FFFFFF', 3.5, a6, [10, 7], 2);
          curve(g, X => { const e = .6 + (X - FX0) / (FX1 - FX0) * .8; return fy(e, cu.t300 * 20); }, FX0 + 1, FX1, GOLD, 5, a6, null, 2);
          line(g, ex(1), FY0, ex(1), FY1, GOLD, 2, [6, 6], a6); tx(g, '1', ex(1), FY0 + 30, 24, GOLD, a6, { serif: true }); tx(g, '（模糊带宽已放大 20 倍）', 1480, 700, 26, C.mute, a6);
        }
        const a7 = seg(lt, L[7], .6); if (a7 > 0) { fm(g, 'ratio', 1480, 790, 46, { a: a7, al: 'center', p: seg(lt, L[7] + .1, 1) }); tx(g, `铜：T_F ≈ ${Math.round(cu.TF / 1000)}×10³ K，室温 → ${(cu.ratio * 100).toFixed(1)}%`, 1480, 885, 30, GOLD, a7 * seg(lt, L[7] + 1, .5), { w: 800 }); }
        g.restore();
      }
    } });
  function mix2(a, b, f) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s) => Math.round(mix((A >> s) & 255, (B >> s) & 255, f)); return `rgb(${c(16)},${c(8)},${c(0)})`; }
}
// ===================== 7 为什么叫“费米” =====================
{
  const X0 = 1030, X1 = 1790, YB = 800, YT = 330, xl = -2, xr = 6, ex = x => X0 + (x - xl) / (xr - xl) * (X1 - X0), yv = v => YB - v / 3 * (YB - YT), D = FF.dist;
  S.push({ target: 36, lead: 0.8, tail: .6,
    lines: ['那为什么叫“费米”呢？', '因为这些量，都属于服从费米统计的粒子。', '泡利原理逼着粒子一层层往上填，', '才有了“填到哪里为止”的分界线。', '所以，用统计的名字来命名。', '1945 年，狄拉克把这类粒子叫 fermion，', '另一类以玻色命名，叫 boson。'],
    cues: [[s => s.L[5], 'ding']],
    draw(g, lt, s) {
      const L = s.L; strip(g, lt < L[5] ? 6 : 7, seg(lt, .1, .5));
      const cards = [['费米能 ε_F', 'T = 0 时，填到的最高能量'], ['费米球 / 费米面', '被填满的区域，和它的边界'], ['费米子（fermion）', '服从费米统计的粒子']];
      cards.forEach(([a, b], i) => { const t0 = [L[1], L[2], L[5]][i], al = seg(lt, t0, .6), y = 300 + i * 150; box(g, 90, y - 62, 850, 124, GOLD, al, false, 3.5, 'rgba(255,212,59,.05)'); tx(g, a, 130, y - 20, 42, GOLD, al, { al: 'left', w: 800 }); tx(g, b, 130, y + 30, 32, C.ink, al, { al: 'left' }); });
      const a3 = seg(lt, L[3], .6); tx(g, '共同点：服从费米统计 → 泡利原理 → 一层层往上填', 515, 760, 30, C.mute, a3);
      const a4 = seg(lt, L[4], .6); pill(g, '名字来自统计，球和能量沿用它', 515, 850, GOLD, { size: 38, al: 'center', a: a4 });
      // 右：三种统计的占据数（真实计算）
      const ac = seg(lt, L[2], .7); tx(g, '平均占据数 vs x = β(ε − μ)', 1410, 270, 32, C.ink, ac);
      arrow(g, X0 - 10, YB, X1 + 20, YB, C.axis, 3, 12, ac); arrow(g, X0, YB + 6, X0, YT - 30, C.axis, 3, 12, ac); [-2, 0, 2, 4, 6].forEach(x => { line(g, ex(x), YB, ex(x), YB + 8, C.axis, 2, null, ac); tx(g, '' + x, ex(x), YB + 28, 24, C.mute, ac, { serif: true }); }); [1, 2, 3].forEach(v => tx(g, '' + v, X0 - 26, yv(v), 24, C.mute, ac, { serif: true }));
      const pf = seg(lt, L[2] + .3, 1.6);
      curve(g, X => { const x = xl + (X - X0) / (X1 - X0) * (xr - xl); return yv(Math.min(3.1, interp(D.x, D.mb, x))); }, X0 + 1, X1, GRY, 3.5, ac, [10, 8], 2);
      curve(g, X => { const x = xl + (X - X0) / (X1 - X0) * (xr - xl); return yv(interp(D.x, D.fd, x)); }, X0 + 1, X0 + (X1 - X0) * pf, GOLD, 6, ac, null, 2);
      const pb = seg(lt, L[6], 1.6); curve(g, X => { const x = xl + (X - X0) / (X1 - X0) * (xr - xl); const i = D.x.findIndex(v => v >= x); const v = D.be[Math.max(i, 0)]; return yv(v == null ? 3 : Math.min(3, v)); }, ex(0.3), ex(0.3) + (X1 - ex(0.3)) * pb, ORG, 6, pb > 0 ? 1 : 0, null, 2);
      tx(g, '费米–狄拉克（≤1）', ex(-1.9) + 110, yv(1) - 40, 30, GOLD, seg(lt, L[2] + 1.2, .5), { al: 'left', w: 800 }); tx(g, '玻色–爱因斯坦（可>1）', ex(0.6) + 20, yv(2.6) - 8, 30, ORG, pb, { al: 'left', w: 800 }); tx(g, '经典 e^(−x)', ex(1.8), yv(.45) - 50, 28, GRY, ac, { al: 'left' });
      tx(g, '玻色 1924 → 爱因斯坦 1925 预言凝聚 → 1995 实验实现', 1410, 920, 26, C.mute, seg(lt, L[6] + 1.2, .6));
    } });
}
// ===================== 8 总结 =====================
{
  S.push({ target: 28, lead: 0.8, tail: 1.0,
    lines: ['总结一下：这条历史线上，', '费米做的：把泡利原理搬到气体，建立了统计。', '泡利：原理与金属顺磁；狄拉克：独立推导和命名。', '索末菲：把统计用进金属，算出电子热容。', '费米球、费米能，是这套统计在金属里的结果，', '名字，沿用了统计的名字。'],
    cues: [[s => s.L[1], 'ding'], [s => s.L[5], 'ding']],
    draw(g, lt, s) {
      const L = s.L; strip(g, 7, seg(lt, .1, .5));
      const a1 = seg(lt, L[1], .6), a2 = seg(lt, L[2], .6), a3 = seg(lt, L[3], .6);
      box(g, 100, 240, 840, 480, GOLD, a1, false, 4, 'rgba(255,212,59,.06)'); tx(g, '费米做的', 520, 290, 52, GOLD, a1, { w: 900 });
      tx(g, '1926 · 把泡利原理搬到理想气体', 520, 380, 36, C.ink, a1, { w: 700 }); tx(g, '→ 费米统计（动机：热力学第三定律）', 520, 435, 32, C.mute, a1); tx(g, '1927 · 托马斯–费米原子模型', 520, 520, 36, C.ink, seg(lt, L[1] + 1.2, .6), { w: 700 }); tx(g, '（独立于托马斯，把电子当费米气体）', 520, 575, 28, C.mute, seg(lt, L[1] + 1.2, .6));
      box(g, 980, 240, 840, 480, PUR, a2, false, 4, rgba(PUR, .06)); tx(g, '别人做的', 1400, 290, 52, PUR, a2, { w: 900 });
      tx(g, '泡利 · 1925 原理；1927 金属顺磁', 1400, 380, 34, BLUE, a2, { w: 700 }); tx(g, '狄拉克 · 1926 独立推导；1945 命名', 1400, 450, 34, GRN, seg(lt, L[2] + .6, .6), { w: 700 }); tx(g, '索末菲 · 1927–28 金属电子热容', 1400, 520, 34, PUR, a3, { w: 700 }); tx(g, '（费米球、费米能出现在这类研究里）', 1400, 600, 28, C.mute, a3);
      const a4 = seg(lt, L[4], .6); pill(g, '名字来自统计 · 球和能量沿用它', W / 2, 800, GOLD, { size: 46, al: 'center', a: a4 });
      tx(g, '（费米 1938 年的诺贝尔奖，是因为中子，不是因为统计）', W / 2, 880, 28, C.mute, seg(lt, L[5], .6));
    } });
}
setup(S);
