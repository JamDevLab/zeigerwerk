// Tests the pure math block (<script id="core">) embedded in index.html.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const ctx = { module: {} };
vm.createContext(ctx);
vm.runInContext(src, ctx);
const P = ctx.module.exports;

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('sum of 3∠0° and 4∠90° is 5∠53.13°', () => {
  const r = P.analyze([{ mag: 3, angle: 0 }, { mag: 4, angle: 90 }], []);
  close(P.mag(r.U), 5);
  close(P.arg(r.U), Math.atan2(4, 3) * 180 / Math.PI);
  assert.equal(r.phi, null);
});

test('opposite phasors cancel to zero with angle 0', () => {
  const r = P.analyze([{ mag: 5, angle: 0 }, { mag: 5, angle: 180 }], []);
  close(P.mag(r.U), 0);
  assert.equal(P.arg(r.U), 0);
});

test('phi, impedance and power for an inductive load', () => {
  const r = P.analyze([{ mag: 230, angle: 0 }], [{ mag: 10, angle: -30 }]);
  close(r.phi, 30);
  close(r.cosPhi, Math.cos(Math.PI / 6));
  close(P.mag(r.Z), 23);
  close(P.arg(r.Z), 30);
  close(r.S.re, 2300 * Math.cos(Math.PI / 6), 1e-6);   // P
  close(r.S.im, 1150, 1e-6);                            // Q
});

test('phi is normalized across the ±180° boundary', () => {
  const r = P.analyze([{ mag: 1, angle: 170 }], [{ mag: 1, angle: -170 }]);
  close(r.phi, -20);
  assert.equal(P.normAngle(270), -90);
  assert.equal(P.normAngle(-180), 180);
  assert.equal(P.normAngle(540), 180);
});

test('parseNum accepts decimal comma and rejects junk', () => {
  assert.equal(P.parseNum('2,5'), 2.5);
  assert.equal(P.parseNum(' -30 '), -30);
  assert.ok(Number.isNaN(P.parseNum('')));
  assert.ok(Number.isNaN(P.parseNum('abc')));
});

test('niceStep rounds up to 1/2/2.5/5 × 10^n', () => {
  assert.equal(P.niceStep(13), 20);
  assert.equal(P.niceStep(0.3), 0.5);
  assert.equal(P.niceStep(2.1), 2.5);
  assert.equal(P.niceStep(0.07), 0.1);
  assert.equal(P.niceStep(0), 1);
});

test('crc32 matches the known PNG IEND checksum', () => {
  assert.equal(P.crc32(Buffer.from('IEND')), 0xAE426082);
});

test('pngWithPhys inserts a valid pHYs chunk after IHDR', () => {
  // Minimal PNG skeleton: signature + IHDR (13 data bytes) + IEND.
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(P.crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const png = Buffer.concat([sig, chunk('IHDR', Buffer.alloc(13)), chunk('IEND', Buffer.alloc(0))]);

  const out = Buffer.from(P.pngWithPhys(png, 12000));
  assert.equal(out.length, png.length + 21);
  assert.equal(out.toString('latin1', 37, 41), 'pHYs');
  assert.equal(out.readUInt32BE(33), 9);
  assert.equal(out.readUInt32BE(41), 12000);
  assert.equal(out.readUInt32BE(45), 12000);
  assert.equal(out[49], 1);
  assert.equal(out.readUInt32BE(50), P.crc32(out.subarray(37, 50)));
  assert.equal(out.toString('latin1', 58, 62), 'IEND');   // rest unchanged
});

test('fmt uses German formatting and hides -0', () => {
  assert.equal(P.fmt(-0.0001), '0');
  assert.equal(P.fmt(1234.5678), '1.234,568');
  assert.equal(P.fmtRect({ re: 100, im: -50 }), '100 − j50');
});

// ---------- phasor records ----------

const rec = (id, kind, name, fields = {}) => ({
  id, kind, name, format: 'polar', mag: '', angle: '0', re: '', im: '',
  auto: false, isCopy: false, copyOf: null, start: null, inSum: true, ...fields,
});
const pol = (id, name, mag, angle, extra = {}) => rec(id, 'U', name, { mag, angle, ...extra });
const polar = z => ({ m: P.mag(z), a: P.arg(z) });
const SQ3 = Math.sqrt(3);

test('toComplex handles polar, rect, empty fields and invalid input', () => {
  const z = P.toComplex(pol('a', 'U_1', '2,5', '90'));
  close(z.re, 0, 1e-12); close(z.im, 2.5);
  const r = P.toComplex(rec('b', 'U', 'U_1', { format: 'rect', re: '3', im: '-4' }));
  close(r.re, 3); close(r.im, -4);
  const onlyRe = P.toComplex(rec('c', 'U', 'U_1', { format: 'rect', re: '7', im: '' }));
  close(onlyRe.re, 7); close(onlyRe.im, 0);
  const onlyIm = P.toComplex(rec('d', 'U', 'U_1', { format: 'rect', re: '', im: '2' }));
  close(onlyIm.re, 0); close(onlyIm.im, 2);
  assert.equal(P.toComplex(rec('e', 'U', 'U_1', { format: 'rect' })), null);
  assert.equal(P.toComplex(rec('f', 'U', 'U_1', { format: 'rect', re: 'x', im: '1' })), null);
  assert.equal(P.toComplex(pol('g', 'U_1', 'abc', '0')), null);
  assert.equal(P.toComplex(pol('h', 'U_1', '', '0')), null);
});

test('convertFormat polar -> rect -> polar keeps magnitude and angle', () => {
  for (const [m, a] of [['230', '-120'], ['2,5', '45']]) {
    const p = pol('a', 'U_1', m, a);
    const rect = P.convertFormat(p, 'rect');
    assert.equal(rect.format, 'rect');
    const back = P.convertFormat({ ...p, ...rect }, 'polar');
    assert.equal(back.format, 'polar');
    close(P.parseNum(back.mag), P.parseNum(m), 1e-3);
    close(P.parseNum(back.angle), P.parseNum(a), 1e-3);
  }
});

test('splitName, canon, pretty and esc', () => {
  const a = P.splitName('U_12');
  assert.equal(a.main, 'U'); assert.equal(a.sub, '12');
  const b = P.splitName('Uab');
  assert.equal(b.main, 'U'); assert.equal(b.sub, 'ab');
  assert.equal(P.canon('U_12'), P.canon('U12'));
  assert.equal(P.pretty('U_12'), 'U₁₂');
  assert.equal(P.esc('<a&"\'>'), '&lt;a&amp;&quot;&#39;&gt;');
});

// ---------- resolve ----------

const threePhaseStrands = () => [
  pol('p1', 'U_1', '230', '0'),
  pol('p2', 'U_2', '230', '-120'),
  pol('p3', 'U_3', '230', '120'),
];
const lineVals = (ids, R) => ids.map(id => polar(R.vals.get(id).z));

test('resolve: line voltages from strand voltages', () => {
  const list = [...threePhaseStrands(),
    pol('l12', 'U_12', '', '', { auto: true }),
    pol('l23', 'U_23', '', '', { auto: true }),
    pol('l31', 'U_31', '', '', { auto: true })];
  const R = P.resolve(list);
  assert.equal(R.warnings.length, 0);
  const [a, b, c] = lineVals(['l12', 'l23', 'l31'], R);
  for (const x of [a, b, c]) close(x.m, 230 * SQ3, 1e-6);
  close(a.a, 30, 1e-6); close(b.a, -90, 1e-6); close(c.a, 150, 1e-6);
});

test('resolve: strand voltages from line voltages (reverse)', () => {
  const M = '398,3717';
  const list = [
    pol('l12', 'U_12', M, '30'), pol('l23', 'U_23', M, '-90'), pol('l31', 'U_31', M, '150'),
    pol('p1', 'U_1', '', '', { auto: true }),
    pol('p2', 'U_2', '', '', { auto: true }),
    pol('p3', 'U_3', '', '', { auto: true }),
  ];
  const R = P.resolve(list);
  const [a, b, c] = lineVals(['p1', 'p2', 'p3'], R);
  for (const x of [a, b, c]) close(x.m, 230, 1e-3);
  close(a.a, 0, 1e-3); close(b.a, -120, 1e-3); close(c.a, 120, 1e-3);
});

test('resolve: strand and line voltages both on auto are unresolvable', () => {
  const list = ['U_1', 'U_2', 'U_3', 'U_12', 'U_23', 'U_31']
    .map((n, i) => pol('x' + i, n, '', '', { auto: true }));
  const R = P.resolve(list);
  for (const p of list) {
    const v = R.vals.get(p.id);
    assert.equal(v.status, 'unresolvable');
    assert.ok(v.msg && v.msg.length > 0);
  }
});

test('resolve warns only when the line voltage triangle is open', () => {
  const open = P.resolve([pol('a', 'U_12', '400', '30'), pol('b', 'U_23', '400', '-90'), pol('c', 'U_31', '300', '150')]);
  assert.equal(open.warnings.length, 1);
  const closed = P.resolve([pol('a', 'U_12', '400', '30'), pol('b', 'U_23', '400', '-90'), pol('c', 'U_31', '400', '150')]);
  assert.equal(closed.warnings.length, 0);
});

test('resolve: copies follow their source; missing source and copy of copy are unresolvable', () => {
  const src = pol('p1', 'U_1', '230', '10');
  const list = [
    src,
    pol('c1', 'U_1', '', '', { isCopy: true, copyOf: 'p1' }),
    pol('c2', 'U_1', '', '', { isCopy: true, copyOf: 'nope' }),
    pol('c3', 'U_1', '', '', { isCopy: true, copyOf: 'c1' }),
  ];
  const R = P.resolve(list);
  assert.equal(R.vals.get('c1').status, 'ok');
  close(R.vals.get('c1').z.re, R.vals.get('p1').z.re);
  close(R.vals.get('c1').z.im, R.vals.get('p1').z.im);
  assert.equal(R.vals.get('c2').status, 'unresolvable');
  assert.equal(R.vals.get('c3').status, 'unresolvable');
});

// ---------- layout ----------

test('layout without addition: line voltage starts at its anchor strand tip, others at origin', () => {
  const list = [...threePhaseStrands(), pol('l12', 'U_12', '', '', { auto: true })];
  const R = P.resolve(list);
  const L = P.layout(list, R, false);
  const z2 = R.vals.get('p2').z, s = L.start.get('l12');
  close(s.re, z2.re); close(s.im, z2.im);
  for (const id of ['p1', 'p2', 'p3']) {
    close(L.start.get(id).re, 0); close(L.start.get(id).im, 0);
  }
});

test('layout with addition chains inSum phasors head to tail', () => {
  const list = [
    pol('a', 'U_a', '100', '0'),
    pol('b', 'U_b', '60', '90'),
    pol('c', 'U_c', '5', '0', { inSum: false }),
  ];
  const R = P.resolve(list);
  const L = P.layout(list, R, true);
  close(L.start.get('a').re, 0); close(L.start.get('a').im, 0);
  close(L.start.get('b').re, 100, 1e-9); close(L.start.get('b').im, 0, 1e-9);
  close(L.start.get('c').re, 0); close(L.start.get('c').im, 0);
  close(L.chainEnd.U.re, 100, 1e-9); close(L.chainEnd.U.im, 60, 1e-9);
});

test('layout: copy starts at the tip of its start phasor', () => {
  const list = [
    pol('a', 'U_a', '100', '0'),
    pol('b', 'U_b', '50', '90'),
    pol('c', 'U_b', '', '', { isCopy: true, copyOf: 'b', start: 'a' }),
  ];
  const R = P.resolve(list);
  const L = P.layout(list, R, false);
  close(L.start.get('c').re, 100, 1e-9); close(L.start.get('c').im, 0, 1e-9);
});

test('layout terminates on copies whose start phasors point at each other', () => {
  const list = [
    pol('a', 'U_a', '100', '0'),
    pol('c1', 'U_a', '', '', { isCopy: true, copyOf: 'a', start: 'c2' }),
    pol('c2', 'U_a', '', '', { isCopy: true, copyOf: 'a', start: 'c1' }),
  ];
  const R = P.resolve(list);
  const L = P.layout(list, R, false);
  for (const id of ['c1', 'c2']) {
    assert.ok(Number.isFinite(L.start.get(id).re));
    assert.ok(Number.isFinite(L.start.get(id).im));
  }
});

test('layout fromOrigin: line voltages and delta line currents start at the origin', () => {
  const list = [
    pol('u1', 'U_1', '230', '0'), pol('u2', 'U_2', '230', '-120'), pol('u3', 'U_3', '230', '120'),
    pol('u12', 'U_12', '', '', { auto: true }),
    cur('i12', 'I_12', '10', '0'), cur('i23', 'I_23', '10', '-120'), cur('i31', 'I_31', '10', '120'),
    cur('i1', 'I_1', '', '', { auto: true }),
    pol('c', 'U_1', '', '', { isCopy: true, copyOf: 'u1', start: 'u2' }),
  ];
  const R = P.resolve(list);
  const anchored = P.layout(list, R, false), origin = P.layout(list, R, false, true);
  // default: U12 hangs on the tip of U2, I1 on the tip of I31
  close(anchored.start.get('u12').re, R.vals.get('u2').z.re, 1e-9);
  close(anchored.start.get('i1').im, R.vals.get('i31').z.im, 1e-9);
  for (const id of ['u12', 'i1']) {
    close(origin.start.get(id).re, 0, 1e-9); close(origin.start.get(id).im, 0, 1e-9);
  }
  // a start the user chose (here a copy placed on U2) is kept
  close(origin.start.get('c').re, R.vals.get('u2').z.re, 1e-9);
});

test('layout fromOrigin also wins over the addition chain, but not over a position set by the user', () => {
  const list = [pol('a', 'U_a', '100', '0'), pol('b', 'U_b', '50', '90'), pol('c', 'U_c', '30', '180', { pos: { re: 5, im: 5 } })];
  const R = P.resolve(list);
  const chained = P.layout(list, R, true), origin = P.layout(list, R, true, true);
  close(chained.start.get('b').re, 100, 1e-9);          // addition: b hangs on the tip of a
  close(origin.start.get('b').re, 0, 1e-9); close(origin.start.get('b').im, 0, 1e-9);
  close(origin.start.get('c').re, 5, 1e-9);             // dragged by the user: stays
  // the sum itself does not depend on where the parts are drawn
  close(origin.chainEnd.U.re, chained.chainEnd.U.re, 1e-9); close(origin.chainEnd.U.im, chained.chainEnd.U.im, 1e-9);
});

// ---------- sums / defaultInSum ----------

test('sums counts only inSum phasors with status ok', () => {
  const list = [
    pol('a', 'U_a', '100', '0'),
    pol('b', 'U_b', '60', '90'),
    pol('c', 'U_c', '999', '0', { inSum: false }),
    pol('d', 'U_d', 'bad', '0'),
    rec('i', 'I', 'I_1', { mag: '2', angle: '0' }),
  ];
  const S = P.sums(list, P.resolve(list));
  assert.equal(S.nU, 2); assert.equal(S.nI, 1);
  close(S.U.re, 100); close(S.U.im, 60); close(S.I.re, 2);
});

test('defaultInSum is false for copies, line voltages and *ges names', () => {
  assert.equal(P.defaultInSum(pol('a', 'U_1', '1', '0')), true);
  assert.equal(P.defaultInSum(pol('a', 'U_1', '1', '0', { isCopy: true })), false);
  for (const n of ['U_12', 'U_23', 'U_31', 'U_ges']) assert.equal(P.defaultInSum(pol('a', n, '1', '0')), false, n);
});

// ---------- neutral current and strand power ----------

const cur = (id, name, mag, angle, extra = {}) => rec(id, 'I', name, { mag, angle, ...extra });

test('resolve: I_N on auto is I1 + I2 + I3, unresolvable if one is missing', () => {
  const list = [cur('a', 'I_1', '10', '0'), cur('b', 'I_2', '10', '-120'), cur('c', 'I_3', '5', '120'),
    cur('n', 'I_N', '', '', { auto: true })];
  const R = P.resolve(list);
  const zN = R.vals.get('n').z;   // symmetric part cancels, 5∠180° remains
  close(P.mag(zN), 5, 1e-9); close(Math.abs(P.arg(zN)), 60, 1e-9);
  assert.equal(P.defaultInSum(list[3]), false);
  assert.equal(P.autoByDefault(list[3]), true);
  const R2 = P.resolve([cur('a', 'I_1', '10', '0'), cur('n', 'I_N', '', '', { auto: true })]);
  assert.equal(R2.vals.get('n').status, 'unresolvable');
});

test('strandPowers: S_k = U_k · I_k* per strand and total', () => {
  const list = [pol('u1', 'U_1', '230', '0'), pol('u2', 'U_2', '230', '-120'),
    cur('i1', 'I_1', '10', '-30'), cur('i2', 'I_2', '10', '-150')];
  const pw = P.strandPowers(P.resolve(list));
  assert.equal(pw.strands.length, 2);   // strand 3 has no data
  const s1 = pw.strands[0];
  assert.equal(s1.k, 1);
  close(s1.S.re, 2300 * Math.cos(Math.PI / 6), 1e-6);
  close(s1.S.im, 1150, 1e-6);
  close(s1.phi, 30, 1e-9);
  close(pw.total.re, 2 * 2300 * Math.cos(Math.PI / 6), 1e-6);
  close(pw.total.im, 2300, 1e-6);
});

// ---------- delta currents ----------

test('resolve: delta strand currents from line currents, I12 = (I1 − I2) / 3', () => {
  const M = (10 * Math.sqrt(3)).toFixed(6);
  const list = [cur('a', 'I_1', M, '-30'), cur('b', 'I_2', M, '-150'), cur('c', 'I_3', M, '90'),
    cur('d', 'I_12', '', '', { auto: true }), cur('e', 'I_23', '', '', { auto: true }), cur('f', 'I_31', '', '', { auto: true })];
  const R = P.resolve(list);
  const [x, y, z] = ['d', 'e', 'f'].map(id => polar(R.vals.get(id).z));
  for (const v of [x, y, z]) close(v.m, 10, 1e-5);
  close(x.a, 0, 1e-5); close(y.a, -120, 1e-5); close(z.a, 120, 1e-5);
  assert.equal(R.warnings.length, 0);
  assert.equal(P.autoByDefault(list[3]), true);
  assert.equal(P.defaultInSum(list[3]), false);
});

test('resolve: line currents from delta strand currents, I1 = I12 − I31, drawn from the tip of I31', () => {
  const list = [cur('d', 'I_12', '10', '0'), cur('e', 'I_23', '10', '-120'), cur('f', 'I_31', '10', '120'),
    cur('a', 'I_1', '', '', { auto: true })];
  const R = P.resolve(list);
  const v = polar(R.vals.get('a').z);
  close(v.m, 10 * Math.sqrt(3), 1e-9); close(v.a, -30, 1e-9);
  const s = P.layout(list, R, false).start.get('a'), z31 = R.vals.get('f').z;
  close(s.re, z31.re); close(s.im, z31.im);
});

test('resolve warns when line currents of a delta do not add up to zero', () => {
  const R = P.resolve([cur('a', 'I_1', '10', '0'), cur('b', 'I_2', '10', '-120'), cur('c', 'I_3', '5', '120'),
    cur('d', 'I_12', '', '', { auto: true })]);
  assert.equal(R.warnings.length, 1);
});

test('strandPowers uses U12 · I12* in a delta', () => {
  const list = [pol('u', 'U_12', '400', '30'), cur('i', 'I_12', '10', '0')];
  const pw = P.strandPowers(P.resolve(list));
  assert.equal(pw.delta, true);
  assert.equal(pw.strands[0].label, 'L1–L2');
  close(pw.strands[0].S.re, 4000 * Math.cos(Math.PI / 6), 1e-6);
});

// ---------- positions set by drag & drop ----------

test('layout: user placement (pos / start) wins over chain and automatic anchors', () => {
  const list = [...threePhaseStrands(),
    pol('l12', 'U_12', '', '', { auto: true, inSum: false, pos: { re: 10, im: 20 } }),
    pol('x', 'U_x', '50', '0', { start: 'p3' })];
  const R = P.resolve(list);
  const L = P.layout(list, R, true);   // addition on: U1..U3 are chained
  close(L.start.get('l12').re, 10); close(L.start.get('l12').im, 20);
  const s3 = L.start.get('p3'), z3 = R.vals.get('p3').z, sx = L.start.get('x');
  close(sx.re, s3.re + z3.re, 1e-9); close(sx.im, s3.im + z3.im, 1e-9);
  // the chain still uses every inSum phasor: U1 + U2 + U3 (+ U_x) is unaffected by placement
  close(L.chainEnd.U.re, 50, 1e-9); close(L.chainEnd.U.im, 0, 1e-9);
});

// ---------- auxiliary constructions ----------

test('angleBetween is normalized', () => {
  close(P.angleBetween(P.fromPolar(1, 10), P.fromPolar(5, 40)), 30);
  close(P.angleBetween(P.fromPolar(1, 170), P.fromPolar(1, -170)), 20);
});

test('decompose splits a voltage drop into ΔU along and δU across the reference', () => {
  const a = { re: 230, im: 0 }, b = { re: 260, im: 30 };
  const r = P.decompose(a, b, a);
  close(r.along, 30); close(r.across, 30);
  close(r.corner.re, 260); close(r.corner.im, 0);
  // rotated reference: same drop seen from a reference at 90° -> along = 30, across = -30
  const r2 = P.decompose(a, b, { re: 0, im: 1 });
  close(r2.along, 30); close(r2.across, -30);
  assert.equal(P.decompose(a, b, { re: 0, im: 0 }), null);
});

test('voltage drop of a line: ΔU, δU and δ match the textbook formulas', () => {
  // U1 = U2 + I·(R + jX), with I lagging by 30°: ΔU = I(R cos φ + X sin φ), δU = I(X cos φ − R sin φ)
  const U2 = P.fromPolar(230, 0), I = P.fromPolar(20, -30), R = 2, X = 3.5;
  const U1 = P.add(U2, P.mul(I, { re: R, im: X }));
  const phi = 30 * Math.PI / 180;
  const r = P.decompose(U2, U1, U2);
  close(r.along, 20 * (R * Math.cos(phi) + X * Math.sin(phi)));
  close(r.across, 20 * (X * Math.cos(phi) - R * Math.sin(phi)));
  close(P.angleBetween(U2, U1), Math.atan2(r.across, 230 + r.along) * 180 / Math.PI);
});

test('decompose works for a reference that does not start at the origin', () => {
  // the drop is measured between two tips; only the direction of the reference matters
  const r = P.decompose({ re: 10, im: 10 }, { re: 10, im: 15 }, P.fromPolar(3, 90));
  close(r.along, 5); close(r.across, 0);
  close(r.corner.re, 10); close(r.corner.im, 15);
});

test('angleBetween is negative when the second phasor lags', () => {
  close(P.angleBetween(P.fromPolar(1, 0), P.fromPolar(1, -30)), -30);
  close(P.angleBetween(P.fromPolar(1, -170), P.fromPolar(1, 170)), -20);
});

// ---------- circuit ----------
const byName = (r, n) => r.phasors.find(p => p.name === n).z;
const omega = 2 * Math.PI * 50;

test('series RL: |Z|, current lags 45°, voltages add up to U', () => {
  const L = 10 / omega * 1000; // mH so that wL = 10 ohm
  const r = P.circuit({ type: 'series', f: 50, U: 230, Z: [{ R: 10, L }] });
  assert.ok(r.ok);
  close(P.mag(r.Z[0]), Math.hypot(10, 10), 1e-6);
  close(P.arg(byName(r, 'I')), -45, 1e-6);
  const s = P.add(byName(r, 'U_R'), byName(r, 'U_L'));
  close(s.re, 230, 1e-6); close(s.im, 0, 1e-6);
  assert.equal(r.phasors.map(p => p.name).join(), ['U_R', 'U_L', 'I'].join());
  close(r.info.omega, omega);
});

test('series RLC at resonance: I in phase, I = U/R, U_L = -U_C', () => {
  const L = 100; // mH
  const C = 1e6 / (omega * omega * L * 1e-3); // uF
  const r = P.circuit({ type: 'series', f: 50, U: 230, Z: [{ R: 20, L, C }] });
  const I = byName(r, 'I');
  close(I.re, 230 / 20, 1e-6); close(I.im, 0, 1e-6);
  const s = P.add(byName(r, 'U_L'), byName(r, 'U_C'));
  close(s.re, 0, 1e-6); close(s.im, 0, 1e-6);
});

test('parallel R and C: I_C leads U by 90°, currents sum to U/Z', () => {
  const r = P.circuit({ type: 'parallel', f: 50, U: 230, Z: [{ R: 100, C: 10 }] });
  close(P.arg(byName(r, 'I_C')), 90, 1e-9);
  const tot = P.add(byName(r, 'I_R'), byName(r, 'I_C'));
  const q = P.div({ re: 230, im: 0 }, r.Z[0]);
  close(tot.re, q.re, 1e-9); close(tot.im, q.im, 1e-9);
  assert.equal(r.phasors.map(p => p.name).join(), ['U', 'I_R', 'I_C'].join());
});

test('star: symmetric currents sum to zero, unsymmetric differ, U_1 - U_2 = U∠30°', () => {
  const sym = P.circuit({ type: 'star', f: 50, U: 400, Z: [{ R: 10 }] });
  const s = P.sum(['I_1', 'I_2', 'I_3'].map(n => byName(sym, n)));
  close(P.mag(s), 0, 1e-9);
  const d = P.sub(byName(sym, 'U_1'), byName(sym, 'U_2'));
  close(P.mag(d), 400, 1e-9); close(P.arg(d), 30, 1e-9);
  const un = P.circuit({ type: 'star', f: 50, U: 400, Z: [{ R: 10 }, { R: 20 }, { R: 40 }] });
  assert.ok(P.mag(byName(un, 'I_1')) > P.mag(byName(un, 'I_2')));
  assert.ok(P.mag(byName(un, 'I_2')) > P.mag(byName(un, 'I_3')));
});

test('delta: I_12 = U_12/Z_1, line voltages have magnitude U', () => {
  const r = P.circuit({ type: 'delta', f: 50, U: 400, Z: [{ R: 10, L: 20 }] });
  for (const n of ['U_12', 'U_23', 'U_31']) close(P.mag(byName(r, n)), 400, 1e-9);
  const q = P.div(byName(r, 'U_12'), r.Z[0]);
  close(byName(r, 'I_12').re, q.re); close(byName(r, 'I_12').im, q.im);
  close(P.arg(byName(r, 'U_12')), 30, 1e-9);
});

test('circuit errors', () => {
  assert.equal(P.circuit({ type: 'series', f: 0, U: 230, Z: [{ R: 10 }] }).ok, false);
  assert.equal(P.circuit({ type: 'parallel', f: 50, U: 230, Z: [{}] }).ok, false);
  assert.equal(P.circuit({ type: 'series', f: 50, U: 230, Z: [{ R: 0 }] }).ok, false);
  const L = 100, C = 1e6 / (omega * omega * L * 1e-3);
  const k = P.circuit({ type: 'series', f: 50, U: 230, Z: [{ L, C }] });
  assert.equal(k.ok, false);
  assert.match(k.msg, /Kurzschluss/);
});

// ---------- texSym ----------
test('texSym rules', () => {
  assert.equal(P.texSym('U_12', { complex: true }), '\\underline{U}_{12}');
  assert.equal(P.texSym('U_ges'), 'U_{\\mathrm{ges}}');
  assert.equal(P.texSym('U_ges', { complex: true }), '\\underline{U}_{\\mathrm{ges}}');
  assert.equal(P.texSym('U1'), 'U_{1}');
  assert.equal(P.texSym('I12', { complex: true }), '\\underline{I}_{12}');
  assert.equal(P.texSym('δU'), '\\delta U');
  assert.equal(P.texSym('ΔU'), '\\Delta U');
  assert.equal(P.texSym('φ'), '\\varphi');
  assert.equal(P.texSym('U', { italic: false }), '\\mathrm{U}');
  assert.equal(P.texSym('a#b'), 'a\\#b');
});

// ---------- toTikz ----------
test('toTikz output', () => {
  const t = P.toTikz([
    { t: 'line', x1: 0, y1: 0, x2: 1.23456, y2: -0.0001, color: '#ff0000', width: 1.2, dash: 'dashed', arrow: true },
    { t: 'line', x1: 0, y1: 0, x2: 1, y2: 1, color: '#FF0000', width: 1 },
    { t: 'arc', cx: 0, cy: 0, r: 2, a1: 0, a2: 45, color: '#0000ff', width: 0.8, dash: null },
    { t: 'text', x: 1, y: 2, tex: '$\\underline{U}$', color: '#0000ff', size: 'small' },
  ], { comment: 'test' });
  assert.equal((t.match(/\\definecolor/g) || []).length, 2);
  assert.ok(t.includes('\\definecolor{zc1}{HTML}{FF0000}'));
  assert.ok(t.includes('\\draw[zc1, line width=1.2pt, dashed, -{Stealth[length=2.5mm]}] (0,0) -- (1.235,0);'));
  assert.ok(t.includes('(0,0) ++(0:2) arc[start angle=0, end angle=45, radius=2];'));
  assert.ok(t.includes('\\node[text=zc2, font=\\small] at (1,2) {$\\underline{U}$};'));
  assert.ok(t.startsWith('% test\n'));
  assert.ok(t.includes('\\begin{tikzpicture}[x=1cm, y=1cm]'));
  assert.ok(t.endsWith('\\end{tikzpicture}\n'));
});

test('toTikz: clip scope, filled polygon, circle and text anchor', () => {
  const out = P.toTikz([
    { t: 'scope', clip: { x: -1, y: -2, w: 4, h: 3 }, items: [{ t: 'circle', cx: 0, cy: 0, r: 1, color: '#e3e6ec', width: 0.7 }] },
    { t: 'poly', points: [[0, 0], [1, 0], [0.5, 1]], fill: '#555555' },
    { t: 'text', x: 1, y: 2, tex: 'Re', anchor: 'base east' },
  ]);
  assert.match(out, /\\begin\{scope\}\n\\clip \(-1,-2\) rectangle \+\+\(4,3\);\n\\draw\[zc1, line width=0\.7pt\] \(0,0\) circle\[radius=1\];\n\\end\{scope\}/);
  assert.match(out, /\\fill\[zc2\] \(0,0\) -- \(1,0\) -- \(0\.5,1\) -- cycle;/);
  assert.match(out, /\\node\[anchor=base east\] at \(1,2\) \{Re\};/);
});

test('toTikz: label halo becomes a filled node background', () => {
  const out = P.toTikz([{ t: 'text', x: 0, y: 0, tex: '$U$', color: '#1e66d0', halo: '#ffffff' }]);
  assert.match(out, /\\node\[text=zc1, fill=zc2, inner sep=1pt\] at \(0,0\) \{\$U\$\};/);
  assert.match(out, /\\definecolor\{zc2\}\{HTML\}\{FFFFFF\}/);
});

test('reorder sorts one kind and leaves the other kind in place', () => {
  const list = [{ id: 'a', kind: 'U' }, { id: 'x', kind: 'I' }, { id: 'b', kind: 'U' }, { id: 'c', kind: 'U' }, { id: 'y', kind: 'I' }];
  assert.equal(P.reorder(list, 'U', ['c', 'a', 'b']).map(p => p.id).join(), 'c,x,a,b,y');
  assert.equal(P.reorder(list, 'I', ['y', 'x']).map(p => p.id).join(), 'a,y,b,c,x');
  // unknown ids are ignored, missing ones keep their relative order at the end
  assert.equal(P.reorder(list, 'U', ['b', 'zz']).map(p => p.id).join(), 'b,x,a,c,y');
});

test('reorder changes the head-to-tail chain of the addition', () => {
  const list = [pol('r', 'U_R', '100', '0'), pol('l', 'U_L', '60', '90')];
  const R = P.resolve(list);
  const L1 = P.layout(list, R, true), list2 = P.reorder(list, 'U', [list[1].id, list[0].id]);
  const L2 = P.layout(list2, P.resolve(list2), true);
  close(L1.start.get(list[1].id).re, 100);   // U_L starts at the tip of U_R
  close(L2.start.get(list[0].id).im, 60);    // after sorting U_R starts at the tip of U_L
});

test('compareVersions compares numerically, not as text', () => {
  assert.equal(P.compareVersions('1.1.0', '1.1.0'), 0);
  assert.equal(P.compareVersions('1.0.0', '1.1.0'), -1);
  assert.equal(P.compareVersions('1.10.0', '1.9.3'), 1);    // as text '1.10' < '1.9'
  assert.equal(P.compareVersions('2.0', '1.99.99'), 1);
  assert.equal(P.compareVersions('1.2', '1.2.0'), 0);       // missing parts count as 0
  assert.equal(P.compareVersions('1.2.0', 'kaputt'), 0);    // unreadable: treat as equal, never warn
});

test('VERSION matches package.json', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(P.VERSION, pkg.version);
});

test('numStr keeps small values and drops rounding noise', () => {
  assert.equal(P.numStr(0.00012), '0,00012');
  assert.equal(P.numStr(1 / 3), '0,3333');
  assert.equal(P.numStr(230.00004), '230');
  assert.equal(P.numStr(-1.4e-14), '0');
});

test('checkSnapshot refuses ids and kinds that would end up in HTML', () => {
  const snap = (id, kind = 'U') => ({ app: 'zeigerdiagramm', list: [{ id, kind }], aux: [{ id: 'a2' }] });
  P.checkSnapshot(snap('p1'));
  assert.throws(() => P.checkSnapshot(snap('p1"><img src=x onerror=alert(1)>')));
  assert.throws(() => P.checkSnapshot(snap('p1', '"><b>')));
  assert.throws(() => P.checkSnapshot({ ...snap('p1'), aux: [{ id: '"' }] }));
  assert.throws(() => P.checkSnapshot(null));
});
