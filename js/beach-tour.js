// 「ながめる」の自動カメラ：陸、海の上、海の中、焚き火のそば、空。同じ種類が続かないように、まぜて見せる
'use strict';
{
  const F = GAME.life.F, PR = GAME.pier, SE = GAME.sea, PO = GAME.pool, S = Math.sin, C = Math.cos, T = () => U.uT.value;
  // 高さを海面からの高さで決めるとき
  const ab = (x, z, y, tx, tz, ty, fov) => [x, z, y - bedJ(x, z), tx, tz, ty, fov], under = (x, s, y, tx, ts, ty, fov) => { const z = shoreJ(x) + s, tz = shoreJ(tx) + ts; return [x, z, y, tx, tz, bedJ(tx, tz) + ty, fov]; };
  const fy = bedJ(F.x, F.z), low = () => U.dir.value.y > .02 && U.dir.value.y < .5 && U.dir.value.z < .35;
  const L = [
    // ---- 焚き火とラジオ
    ['fire', u => { const a = .9 - u * .8, r = 1.75; return ab(F.x + S(a) * r, F.z + C(a) * r, fy + .42, F.x, F.z, fy + .2, 46); }],
    ['fire', u => ab(F.x - 2.5 + u * .5, F.z + 1.3 - u * .25, fy + .85, F.x - .3, F.z - 2.2, fy + .45, 50)],
    ['fire', u => ab(F.x + .6 - u * .5, F.z - 6.2, fy + .5 + u * .15, F.x, F.z, fy + .45, 42)],
    // ---- 浜辺と空
    ['land', u => { const x = -46 + u * 30, z = shoreJ(x) - 16; return ab(x, z, 13 - u * 2, x + 34, shoreJ(x + 34) + 3, .5); }],
    ['land', u => { const x = 16 - u * 9; return ab(x, shoreJ(x) + 3, 36, x - 1, shoreJ(x) - 7, 0, 56); }],
    ['land', u => { const x = 9 - u * 1.2; return [x, shoreJ(x) + 2.2, .22, x - 6, shoreJ(x - 6) - 9, .55, 48]; }],
    ['sky', u => { const x = 17 + u, z = shoreJ(x) + 9; return [x, z, .5, x + 6 - u * 5, z - 20, 15 + u * 2, 62]; }],
    ['sky', u => { const d = U.dir.value, x = -6 + u * 1.5, z = shoreJ(x) + 4.5; return [x, z, 1.15, x + d.x * 60, z + d.z * 60, Math.max(1.5, d.y * 60 * .8), 46]; }, low],
    PO && ['land', u => { const [x, z] = PC, a = .6 + u * .5; return ab(x + S(a) * 2.5, z + C(a) * 2.5, bedJ(x, z) + 1.55, x, z, bedJ(x, z) + .15, 42); }],
    // ---- 海の上
    PR && ['sea', u => { const z = lerp(PR.ZA - 3, PR.ZB + 9, u); return ab(PR.X, z, PR.y(z) + 1.5, PR.X + .3, z - 14, PR.y(z) + .9); }],
    PR && ['sea', u => ab(PR.X + 11 - u * 2.5, PR.ZB + 7, 1.15, PR.X, PR.ZB + 9 + u * 3, 1.5, 48)],
    ['sea', u => { const x = F.x + 7 - u * 5; return ab(x, shoreJ(x) - 17, 1.5, F.x, F.z, 1.6, 44); }],
    ['sea', u => { const x = -10 + u * 16; return ab(x, shoreJ(x) - 48, 5.5, x + 26, shoreJ(x + 26) - 20, 0); }],
    // ---- 海の中
    ...[[2, -62, 2.2, .9], [0, -72, 1.9, -.8], [-33, -70, 2.9, -2.5], [40, -43, 2.3, 2], [80.6, -66, 1.7, -.5]].map(([x, s, y, v], i) => ['under', [u => under(x - u * 2, s, 1.1, x - 1, s - 5, 9, 62), u => under(1.7 - u * .8, -70.5 - u * 3, 1.9, 0, -84, 2.6), u => under(-33 - u * 2.5, -70, 2.9, -40, -80, 1.6), u => under(40 + u * 2, -43 - u * 3, 2.3, 43, -58, 3.4), u => under(80.6 - u * .5, -66 - u * 3, 1.7, 80, -82, 2.4)][i]]),
    ['under', u => under(-73 - u * 2, -46 - u * 2, .75, -76, -56, .5), () => DAY.el > 0], ['under', u => under(-72 + u * 2, -118 - u * 2, 5, -72, -132, 6), () => DAY.el < .02],
    ['under', u => under(8 - u * 16, -74 - u * 6, 7.5, 4 - u * 16, -84 - u * 6, 1.5), () => DAY.el > 0],
    // 魚の群れについていく
    ...[0].map(i => ['under', (() => { let q = null, l = 1; return u => { if (u < l || !q) { const [x, z] = SE.schoolAt(i, T() + 7), b = bedJ(x, z); q = [x, z, b]; } l = u; const a = .7 + u * .5, x = q[0] + S(a) * 4.6, z = q[1] + C(a) * 4.6, [hx, hz] = SE.schoolAt(i, T()); return ab(x, z, Math.min(-.7, Math.max(bedJ(x, z) + 1, bedJ(x, z) + 1.9)), lerp(q[0], hx, .6), lerp(q[1], hz, .6), lerp(q[2], -.5, .45)); }; })(), () => DAY.el > -.05]),
    // ウミガメのあとを泳ぐ
    ['under', u => { const t = T(), a = SE.tPos(t), b = SE.tPos(t - 9), d = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1, k = 3.1 / d, nx = (a[2] - b[2]) / d, nz = -(a[0] - b[0]) / d, e = 1.5 - u; const x = a[0] - (a[0] - b[0]) * k + nx * e, z = a[2] - (a[2] - b[2]) * k + nz * e; return ab(x, z, Math.min(-.5, Math.max(bedJ(x, z) + .6, a[1] + .35)), a[0], a[2], a[1]); }]
  ].filter(Boolean);
  const PC = [PO?.x || 0, PO?.z || 0];
  // もとからあるアングル（砂浜6、木かげ2、焚き火とパラソル2、桟橋1）。海の中の2つは、上の新しいほうにまかせる
  const G = ['land', 'sea', 'land', 'land', 'land', 'sky', ...Array(Math.max(0, SHOTS.length - 6)).fill('land')], skip = new Set([10, 11]); G[8] = 'fire'; G[12] = 'sea';
  const base = SHOTS.length, cond = {}; L.forEach(([g, f, c], i) => { SHOTS.push(f); G[base + i] = g; if (c) cond[base + i] = c; });
  const W = { under: .36, sea: .18, land: .24, fire: .12, sky: .1 }; let bag = {}, last = '', cur = 0;
  GAME.tour = { G, base, next() { const r = Object.entries(W).map(([k, w]) => [k, k === last ? w * .25 : w]); let q = Math.random() * r.reduce((a, b) => a + b[1], 0), g = 'land'; for (const [k, w] of r) if ((q -= w) <= 0) { g = k; break; } last = g;
    const ok = i => G[i] === g && !skip.has(i) && i !== cur && (!cond[i] || cond[i]()); let b = (bag[g] || []).filter(ok); if (!b.length) { b = SHOTS.map((_, i) => i).filter(ok); for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } } cur = b.pop() ?? 0; bag[g] = b; return cur; } };
}
