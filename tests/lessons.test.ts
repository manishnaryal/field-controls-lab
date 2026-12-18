import assert from "node:assert/strict";
import test from "node:test";
import katex from "katex";
import { lessons } from "../lib/load-course";
import { lessonReading, lessonParts } from "../lib/lesson-reading";
import { lessonLabs, textbookLabs } from "../lib/lesson-labs";
import { experiments } from "../lib/studies";
import { equation, models } from "../lib/models";
import {
  driveStep,
  poles,
  bodeAt,
  bodeTypes,
  freqGrid,
} from "../lib/simulations/classical";

test("Each lesson teaches a specific example, has distinct checks and links to two sections", () => {
  const all = lessons();
  assert.equal(new Set(all.map((l) => l.challenge.q)).size, all.length);
  assert.equal(new Set(all.map((l) => l.body)).size, all.length);
  const dedicated = new Set([
    "f-a-5",
    "f-a-6",
    "f-a-7",
    "f-c-6",
    "f-d-4",
    "f-d-5",
    "at-a-6",
    "at-b-2",
    "at-d-2",
  ]);
  for (const l of all) {
    const parts = lessonParts(l.body);
    assert.equal(parts.length, 3, l.id);
    assert.ok(
      parts.every((p) => p.source.split(/\s+/).length >= 38 && p.title),
      l.id,
    );
    assert.ok(
      parts.some((p) => /\d/.test(p.source)),
      l.id,
    );
    const refs = lessonReading(l);
    assert.equal(new Set(refs.map((s) => s.href)).size, 2, l.id);
    for (const r of refs)
      assert.ok(
        r.title && r.ref && /^\/library\/.+#part-\d+$/.test(r.href),
        l.id,
      );
    const c = l.challenge;
    assert.ok(
      c.alt && c.answer && c.distractor && c.why && c.q !== l.cards[0].q,
      l.id,
    );
    assert.equal(new Set([c.answer, c.distractor, c.alt]).size, 3, l.id);
    assert.ok(
      lessonLabs[l.model] ||
        experiments[textbookLabs[l.model]] ||
        dedicated.has(l.model) ||
        l.module === "PI-E",
      l.id,
    );
    const m = models[l.model];
    for (const tex of [
      l.tex,
      equation(m, m.av, m.bv),
      equation(m, m.av * 2, m.bv),
      ...Array.from(l.body.matchAll(/\$([^$]+)\$/g), (match) => match[1]),
    ]) {
      assert.match(
        katex.renderToString(tex, { throwOnError: true, strict: "error" }),
        /katex-mathml/,
      );
    }
    assert.doesNotMatch(equation(m, m.av, m.bv), /\b[ab]\b/, l.id);
  }
});

for (const [id, m] of Object.entries(lessonLabs)) {
  test(id + " · plotted experiments remain finite at slider corners", () => {
    const defaults = m.knobs.map((k) => k[4]);
    const grid = Array.from({ length: 2 ** m.knobs.length }, (_, mask) =>
      m.knobs.map((k, i) => k[1 + ((mask >> i) & 1)]),
    );
    for (const values of [defaults, ...grid]) {
      const result = m.run(...values);
      assert.ok(
        result.plots.reduce((count, p) => count + p.names.length, 0) >= 2,
      );
      assert.ok(result.plots.length && result.metrics.length >= 2);
      for (const p of result.plots) {
        assert.ok(
          p.axis &&
            p.end > (p.start ?? 0) &&
            p.names.length === p.lines.length &&
            p.names.length <= 4 &&
            p.names.length >= 1,
        );
        for (const line of p.lines)
          assert.ok(line.length > 1 && line.every(Number.isFinite));
      }
      assert.doesNotMatch(
        JSON.stringify(result.metrics),
        /NaN|Infinity|undefined/,
      );
    }
  });
}
test("Root locus branches, breakaway, conjugate poles and unit step agree", () => {
  const near = (x: number, y: number) => assert.ok(Math.abs(x - y) < 1e-9);
  for (const p of [1, 1.5, 2, 4]) {
    const k = (p * p) / 4;
    const [a, b] = poles(0, p);
    near(a.re, 0);
    near(b.re, -p);
    for (const pole of poles(k, p)) {
      near(pole.re, -p / 2);
      near(pole.im, 0);
    }
    const [up, down] = poles(k + 4, p);
    near(up.im, 2);
    near(down.im, -2);
    near(up.re, -p / 2);
    for (const gain of [0, k / 2, k, k + 4, 16]) {
      near(driveStep(gain, p, 0), 0);
      for (const { re, im } of poles(gain, p)) {
        near(re * re - im * im + p * re + gain, 0);
        near((2 * re + p) * im, 0);
      }
    }
  }
  near(driveStep(1, 2, 1), 1 - 2 / Math.E);
  near(driveStep(0, 2, 3), 0);
  near(driveStep(5, 2, Math.PI / 2), 1 + Math.exp(-Math.PI / 2));
  assert.ok(driveStep(0.5, 2, 3) < driveStep(1, 2, 3));
});
test("Bode magnitude and phase at the corner, resonance, gain and pure delay", () => {
  const [low, high, two, res] = bodeTypes.map((t) => bodeAt(t, 10, 10, 0.25));
  assert.ok(Math.abs(low.db + 3.01029996) < 1e-7);
  assert.equal(low.degrees, -45);
  assert.equal(high.degrees, 45);
  assert.equal(high.db, low.db);
  assert.equal(two.degrees, -90);
  assert.equal(two.ratio, 0.5);
  assert.equal(res.ratio, 2);
  assert.equal(res.degrees, -90);
  for (const type of bodeTypes)
    for (const w of freqGrid) {
      const base = bodeAt(type, w, 10, 0.2),
        changed = bodeAt(type, w, 10, 0.2, 2, 0.01);
      assert.ok(
        Number.isFinite(changed.db) && Number.isFinite(changed.degrees),
      );
      assert.equal(changed.ratio, base.ratio * 2);
      assert.ok(Math.abs(changed.phase - base.phase + 0.01 * w) < 1e-9);
    }
});
