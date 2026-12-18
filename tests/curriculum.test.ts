import assert from "node:assert/strict";
import test from "node:test";
import katex from "katex";
import { units, books } from "../lib/curriculum";
import {
  solveQP,
  motorComparison,
  terminalRun,
} from "../lib/studies/predictive";
import {
  fundamental,
  harmonicRun,
  harmonicRoots,
} from "../lib/studies/nonlinear";
import { singular } from "../lib/studies/multivariable";
import { identifyPlant, rmse } from "../lib/studies/discovery";
import { fitRecord, prbs } from "../lib/studies/identification";
import { labLinks, studyText, studyHits } from "../lib/book-content";
import { lessons } from "../lib/load-course";
import { experiments } from "../lib/studies";
import { smooth, compareFilters } from "../lib/studies/filtering";
import { motorGain } from "../lib/studies/motor";

test("Filtering reproduces linear estimates and offline covariance bounds", () => {
  for (const seed of [1, 8, 11, 18]) {
    const { truth, observations, ekf, ukf } = compareFilters(0, 0.6, seed, 80);
    const alt = compareFilters(0, 0.6, seed, 100);
    assert.deepEqual(truth, alt.truth);
    assert.deepEqual(observations, alt.observations);
    assert.ok(ekf.every((v, i) => Math.abs(v - ukf[i]) < 1e-10));
    const { ms, mf, ps, pf } = smooth(0.8, 0.3, seed);
    assert.equal(ms[80], mf[80]);
    assert.ok(ps.every((p, i) => p >= 0 && p <= pf[i]));
  }
});

const used = new Set<string>(),
  slugs = new Set(lessons().map((l) => l.id));
for (const unit of units) {
  const guide = studyText(unit);

  for (const section of guide.sections) {
    for (const b of section.blocks)
      if (b.startsWith("@ ")) used.add(b.slice(2));
  }
  test(unit.book + " · " + unit.id + " reading, math, links and checks", () => {
    assert.ok(guide.intro.length > 60);
    assert.ok(guide.sections.length >= 3);
    for (const section of guide.sections) {
      assert.ok(section.title && section.ref);
      if (unit.page) assert.match(section.ref, /PDF \d+/);
      assert.equal(
        section.blocks.filter((b) => b.startsWith("? ")).length,
        1,
        section.title,
      );
    }
    for (const b of [guide.intro, ...guide.sections.flatMap((s) => s.blocks)]) {
      assert.ok(b.length > 2);
      if (b.startsWith("@ ")) assert.ok(experiments[b.slice(2)], b);
      if (b.startsWith("+ ")) assert.ok(slugs.has(b.slice(2)), b);
      if (b.startsWith("? ")) {
        const parts = b.slice(2).split(" | ");
        assert.equal(parts.length, 3, b);
        if (parts[1])
          assert.match(parts[1], /^-?\d+(\.\d+)?(~\d+(\.\d+)?)?$/, b);
        assert.ok(parts[2].trim().length > 12);
      }
      if (b.startsWith("~~~")) {
        assert.ok(b.endsWith("~~~"));
        continue;
      }
      if (b.startsWith("$$")) {
        assert.ok(b.endsWith("$$"));
        katex.renderToString(b.slice(2, -2), {
          displayMode: true,
          strict: "error",
        });
      } else {
        assert.equal(b.split("$").length % 2, 1, b);
        for (const m of Array.from(b.matchAll(/\$([^$]+)\$/g)))
          katex.renderToString(m[1], { strict: "error" });
      }
    }
  });
}
test("Curriculum has unique track references and search links", () => {
  assert.equal(books.length, 12);
  assert.equal(new Set(units.map((u) => u.id)).size, 40);
  const hits = studyHits();
  assert.equal(new Set(hits.map((h) => h.href)).size, hits.length);
});
for (const [id, model] of Object.entries(experiments)) {
  test("Experiment · " + id + " at defaults and parameter limits", () => {
    assert.ok(used.has(id), "Missing embed for " + id);
    const knobs = model.knobs;
    for (const mask of [
      -1,
      ...Array.from({ length: 2 ** knobs.length }, (_, i) => i),
    ]) {
      const settings = knobs.map((k, i) =>
        mask === -1 ? k[4] : k[mask & (1 << i) ? 1 : 2],
      );
      const result = model.run(...settings);
      assert.ok(result.plots.length > 0 && result.metrics.length > 0);
      assert.ok(
        !/NaN|Infinity|undefined/.test(JSON.stringify(result.metrics)),
        JSON.stringify({ settings, m: result.metrics }),
      );
      for (const trace of result.plots) {
        assert.equal(trace.names.length, trace.lines.length);
        assert.ok(trace.end > (trace.start ?? 0));
        for (const line of trace.lines)
          assert.ok(
            line.length > 1 && line.every(Number.isFinite),
            JSON.stringify(settings),
          );
      }
    }
  });
}
test("Nyquist path and unstable pole count agree", () => {
  for (const k of [0.6, 1, 1.5]) {
    const { plots, metrics } = experiments.nyquist.run(k, 1);
    const [re, im] = plots[0].lines;
    assert.ok(
      re.every(
        (z, i) => Math.abs((z + k / 2) ** 2 + im[i] ** 2 - (k * k) / 4) < 1e-9,
      ),
    );
    assert.equal(metrics[0][1], k > 1 ? "−1" : k === 1 ? "On −1" : "0");
  }
});
test("Physical invariants for the motor and sampler", () => {
  assert.equal(experiments.alias.run(83, 100, 40).metrics[0][1], "17 Hz");
  assert.equal(experiments.timing.run(20, 4, 1).metrics[3][1], "Unstable");
  const a = Math.exp(-0.1),
    b = 4 * (1 - a);
  assert.ok(Math.abs(a - b * motorGain(a, b, 1, 1)) < 1);
  assert.ok(motorGain(a, b, 1, 1) > motorGain(a, b, 1, 2));
  const [continuous, , mapped] = experiments.flywheel.run(20, 20, 12).plots[0]
    .lines;
  assert.ok(mapped.every((v, i) => Math.abs(v - continuous[i]) < 1e-6));
});
test("Every assigned book has a reading, an example for every section and at least one lab", () => {
  assert.deepEqual(
    books.map((b) => b.code),
    [
      "F1",
      "F2",
      "F3",
      "F4",
      "F5",
      "F6",
      "AT1",
      "AT2",
      "AT3",
      "AT4",
      "AT5",
      "AT6",
    ],
  );
  const links = labLinks();
  assert.equal(links.length, 38);
  assert.equal(
    units.reduce((n, u) => n + studyText(u).sections.length, 0),
    172,
  );
  for (const book of books) {
    assert.ok(links.some((l) => l.book === book.code));
    for (const u of book.units) {
      const guide = studyText(u);
      for (const section of guide.sections) {
        const content = section.blocks
          .filter((b) => !b.startsWith("? "))
          .join(" ");
        assert.ok(content.split(/\s+/).length > 60, u.id + " " + section.title);
      }
    }
  }
});
test("Active constraints satisfy the worked QP and sampled motor bounds", () => {
  const p = solveQP(
    [
      [3, 1],
      [1, 2],
    ],
    [4, 2],
    [
      [-1, 0],
      [0, -1],
      [1, 0],
      [0, 1],
    ],
    [1, 1, 1, 1],
  );
  assert.deepEqual(p.x, [-1, -0.5]);
  assert.ok(Math.abs(p.dual[0] - 0.5) < 1e-8);
  for (const [n, m, u, c] of [
    [8, 5, 8, 20],
    [4, 1, 4, 14],
    [12, 12, 12, 30],
    [10, 7, 6, 18],
  ]) {
    const run = motorComparison(n, m, u, c, true);
    assert.equal(run.times.length, 100);
    assert.ok(run.predicted.every((x) => Math.abs(x) <= c + 1e-7));
    assert.ok(run.controls.every((x) => Math.abs(x) <= u + 1e-7));
  }
  assert.equal(terminalRun(2, 0).failed, 1);
  assert.equal(terminalRun(2, 1).failed, -1);
});
test("Harmonic predictions checked against nonlinear trajectories and a finer step", () => {
  assert.ok(Math.abs(fundamental(2, 1) - 0.609) < 0.001);
  const roots = harmonicRoots(12, 0);
  assert.equal(roots.length, 1);
  const a = harmonicRun(12, 0, 2),
    b = harmonicRun(12, 0, 2, 0.005);
  assert.ok(
    Math.abs(a.peak - roots[0]) < 0.025 && Math.abs(b.peak - a.peak) < 0.002,
  );
  assert.equal(harmonicRoots(16, 0.25).length, 2);
  assert.ok(
    harmonicRun(16, 0.25, 0.1).peak < 0.01 && harmonicRun(16, 0.25, 2).peak > 2,
  );
});
test("Singular directions, structured gains and modal loops", () => {
  const [strong, weak] = singular(1, 0.8, 0.8, 1);
  assert.ok(Math.abs(strong - 1.8) < 1e-10 && Math.abs(weak - 0.2) < 1e-10);
  assert.equal(singular(1, 1, 1, 1)[1], 0);
  assert.equal(experiments.structure.run(2, 0.2, 1).metrics[1][1], "0.632");
  assert.equal(experiments.weighted.run(2, 1, 0.6, 0.1).metrics[2][1], "1.033");
});
test("Linear and sparse identification are scored on unseen trajectories", () => {
  const linear = identifyPlant(0, 0, 0.035, 1),
    nonlinear = identifyPlant(0.14, 0, 0.035, 1);
  assert.ok(Math.abs(linear.A - 0.82) < 1e-5);
  assert.ok(rmse(linear.test.truth, linear.era) < 1e-6);
  assert.ok(rmse(nonlinear.test.truth, nonlinear.sindy) < 1e-6);
  assert.ok(Math.abs(nonlinear.coef[5] + 0.14) < 1e-5);
  assert.notDeepEqual(
    nonlinear.train.input.slice(0, 120),
    nonlinear.test.input,
  );
  const x = prbs(254, 1);
  assert.deepEqual(x.slice(0, 127), x.slice(127));
  assert.equal(
    new Set(x.slice(0, 127).map((_, i) => x.slice(i, i + 7).join(","))).size,
    127,
  );
  const clean = fitRecord(0, 2),
    noise = fitRecord(0.15, 2);
  for (const m of [clean.A, clean.O])
    assert.ok(Math.abs(m.a - 0.82) < 1e-5 && Math.abs(m.b - 0.18) < 1e-5);
  assert.ok(
    rmse(noise.valid.truth, noise.o) < rmse(noise.valid.truth, noise.a),
  );
});
