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
    "at-a-6",
    "at-b-2",
    "at-d-2",
  ]);
  for (const l of all) {
    const parts = lessonParts(l.body);
    assert.equal(parts.length, l.module.startsWith("F-") ? 5 : 3, l.id);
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
      ...Array.from(
        l.body.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+)\$/g),
        (match) => match[1] || match[2],
      ),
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
      m.knobs.map((k, i) => ((mask >> i) & 1 ? k[2] : k[1])),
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

test("Foundations teaches a worked calculation, a labelled table and a new question with reasoning in each lesson", () => {
  const prompts = new Set<string>();
  const track = lessons().filter((l) => l.module.startsWith("F-"));
  assert.equal(track.length, 46);
  for (const l of track) {
    const [, , math, example, reflection] = lessonParts(l.body);
    assert.match(math.source, /\$\$\n[^$]+\n\$\$/, l.id);
    assert.match(example.source, /<caption>.+<\/caption>/, l.id);
    assert.ok((example.source.match(/scope="row"/g) ?? []).length >= 2, l.id);
    const question = reflection.source.match(
      /<summary>(.+\?)<\/summary>\s+([\s\S]+)<\/details>/,
    );
    assert.ok(question && question[2].trim().split(/\s+/).length >= 25, l.id);
    prompts.add(question[1]);
  }
  assert.equal(prompts.size, track.length);
});

test("The roller, fan, camera, cart and PID worked values agree with the plotted machines", () => {
  const run = (name: string, ...args: number[]) =>
    lessonLabs[name].run(...args).plots[0].lines;
  const roller = run("f-a-1", 6, 2, 1)[0];
  assert.equal(roller[(roller.length - 1) / 6].toFixed(2), "2.36");
  const fans = run("f-a-3", 2, 4, 2);
  assert.deepEqual(
    fans.slice(0, 2).map((y) => y[(y.length - 1) / 6].toFixed(2)),
    ["5.06", "6.92"],
  );
  const camera = run("f-b-2", 4, 5);
  assert.deepEqual(
    camera.map((y) => Math.round(y.at(-1)!)),
    [1, -4],
  );
  const cart = run("f-b-5", 3, 0.5, 1);
  assert.deepEqual(
    cart.map((y) => y[(y.length - 1) / 2]),
    [3, 1.75, -1, 3.75],
  );
  const hold = run("f-c-4", 20, 150);
  assert.equal(hold[0][1].toFixed(4), "0.0498");
  assert.deepEqual(
    hold[1].slice(1, 4).map((v) => v.toFixed(3)),
    ["-0.200", "0.040", "-0.008"],
  );
  assert.deepEqual(
    run("f-d-1", 2, 3, 0.5).map((y) => y.at(-1)),
    [3.5, 0.5],
  );
});
test("Sampled control crosses the slow clock stability limit between gain 2.1 and 2.2", () => {
  const lab = lessonLabs["f-c-6"];
  for (const k of [2.1, 2.2, 4]) {
    const out = lab.run(k);
    const first = out.plots[0].lines[0];
    assert.equal(first[99], 0);
    assert.equal(first[100], k * (1 - Math.exp(-1)));
    assert.equal(Math.abs(+out.metrics[0][1]) < 1, k === 2.1);
    assert.ok(out.metrics.slice(1).every(([, v]) => Math.abs(+v) < 1));
    assert.ok(Math.abs(out.plots[0].lines[1].at(-1)! - k / (1 + k)) < 1e-9);
  }
});
test("Kalman variance and weight examples use a consistent first sample and fixed observations", () => {
  const track = lessonLabs["f-d-4"];
  const run = track.run(4, 1, 0.4);
  assert.deepEqual(
    run.metrics.map(([, s]) => +s),
    [0.8, 14, 0.8, 1.2],
  );
  assert.deepEqual(
    track
      .run(1, 4, 0.4)
      .metrics.slice(0, 2)
      .map(([, s]) => +s),
    [0.2, 11],
  );
  assert.equal(track.run(4, 1, 1).plots[0].lines[0][0], 14);
  const [a, b] = run.plots[1].lines;
  assert.ok(a.every((w, i) => w + b[i] === 1));
  const tune = lessonLabs["f-d-5"];
  const low = tune.run(2, 4),
    high = tune.run(2, 9);
  assert.deepEqual(low.plots[0].lines.slice(1), high.plots[0].lines.slice(1));
  assert.deepEqual(
    low.metrics.map(([, s]) => +s),
    [0.429, 0.386, 3.017],
  );
  assert.deepEqual(
    high.metrics.map(([, s]) => +s),
    [0.25, 0.262, 3.518],
  );
  assert.deepEqual(
    lessonLabs["f-d-7"].run(4, 6).metrics.map(([, s]) => +s),
    [0.6, 12, 2.4],
  );
});

test("Each later lesson can revisit an appropriate prerequisite", () => {
  const all = lessons(),
    topics = all.filter((l) => l.module === "F-0");
  const later = all.filter((l) => l.module !== "F-0").map((l) => l.id);
  assert.equal(topics.length, 15);
  assert.deepEqual(
    topics.map((t) => t.order),
    Array.from({ length: 15 }, (_, i) => i + 1),
  );
  assert.deepEqual(
    new Set(topics.flatMap((l) => l.applications ?? [])),
    new Set(later),
  );
  for (const topic of topics) {
    assert.ok(topic.applications && topic.applications.length >= 2, topic.id);
    assert.equal(
      topic.applications.length,
      new Set(topic.applications).size,
      topic.id,
    );
  }
});
test("Prerequisite sliders reproduce the numerical examples", () => {
  const expected = [
    [3, 50, 60],
    [1.5, 12, 30],
    [14.715, 1.386, 4.159],
    [40, 69.282, 1.047],
    [200, 90, 1.414],
    [10, 2, 7],
    [0.5, 2, 9.81],
    [0.5, 0.926, 0.025],
    [2, 0.2, 16, 8],
    [2000, 0.2, 400],
    [9, 4, -1, -4],
    [9, 3.75, 2.003],
    [0.75, 1.5, 0.5, 2],
    [11, 1, 1.414],
    [4, 3, 34, 2],
  ];
  expected.forEach((values, i) => {
    const lab = lessonLabs["f-0-" + (i + 1)];
    assert.deepEqual(
      lab.run(...lab.knobs.map((k) => k[4])).metrics.map(([, v]) => +v),
      values,
      lab.title,
    );
  });
});
test("Energy, motor power and piston power balance across the plotted ranges", () => {
  const near = (x: number, y: number) => assert.ok(Math.abs(x - y) < 1e-8);
  for (const damping of [0, 1, 12]) {
    const [spring, motion, total, heat] = lessonLabs["f-0-8"].run(10, damping)
      .plots[0].lines;
    for (let i = 0; i < spring.length; i++) {
      near(spring[i] + motion[i] + heat[i], 0.5);
      if (i) assert.ok(total[i] <= total[i - 1] + 1e-8);
    }
  }
  const [supply, loss, shaft] = lessonLabs["f-0-9"].run(80, 2).plots[0].lines;
  supply.forEach((power, i) => near(power, loss[i] + shaft[i]));
  const [force, speed] = lessonLabs["f-0-10"].run(2, 12, 10).plots;
  force.lines[0].forEach((f, i) => near(f * speed.lines[0][i], 400));
});
