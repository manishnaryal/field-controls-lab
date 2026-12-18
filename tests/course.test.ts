import assert from "node:assert/strict";
import test from "node:test";

import { catalog, lessons } from "../lib/load-course";
import { library } from "../lib/course";
import { models } from "../lib/models";
import { interviews } from "../lib/interviews";
import { bankQuestions, isTemplateCard } from "../lib/question-bank";
import { simulateArm, dynamics, blend } from "../lib/simulations/arm";
import {
  plan,
  phaseTrace,
  fitStep,
  localize,
} from "../lib/simulations/learning";
test("every activity has a unique route and complete MDX, references and assessment data", async () => {
  const { compile } = await import("@mdx-js/mdx");
  const all = lessons();
  assert.deepEqual(
    catalog().map((m) => m.lessons.length),
    [15, 9, 8, 7, 7, 7, 7, 6, 6, 7, 6, 8, 6, 11, 6],
  );
  assert.equal(new Set(all.map((l) => l.id)).size, 116);
  assert.equal(Object.keys(interviews).length, 31);
  assert.equal(all.filter((l) => interviews[l.model]).length, 31);
  for (const l of all) {
    assert.ok(
      l.cards.length >= 2 &&
        l.cards.length <= 4 &&
        l.objectives.length >= 2 &&
        l.objectives.length <= 3,
      l.id,
    );
    assert.ok(
      l.cards
        .slice(0, 2)
        .every(
          (c) => c.answer && c.q && c.distractor && c.answer !== c.distractor,
        ),
      l.id,
    );
    assert.ok(
      l.problem &&
        l.note &&
        l.intuition &&
        l.field &&
        l.formula &&
        l.prompt &&
        l.minutes >= 15 &&
        l.minutes <= 25,
      l.id,
    );
    assert.ok(library[l.reading.split(" ")[0]], l.id);
    await compile(l.body, {
      remarkPlugins: [(await import("remark-math")).default],
      rehypePlugins: [(await import("rehype-katex")).default],
    });
  }
});
test("calculators remain finite across both input ranges and exercises", () => {
  for (const l of lessons()) {
    const m = models[l.model];
    assert.ok(m, l.id);
    for (const x of [m.av / 10, m.av, m.av * 2, m.max[0]])
      for (const y of [m.bv / 10, m.bv, m.bv * 2, m.max[1]])
        assert.ok(Number.isFinite(m.calc(x, y)), l.id);
  }
  assert.equal(models["f-a-1"].calc(6, 2), 3);
  assert.equal(models["f-c-1"].calc(70, 100), 30);
  assert.equal(models["f-d-4"].calc(4, 1), 0.8);
  assert.equal(models["pi-f-2"].calc(12, 20), 0.1);
});
test("mass matrix is positive definite and payload torque matches the lever arm", () => {
  for (const p of [0, 2, 5])
    for (const q of [0, 0.6, Math.PI]) {
      const m = dynamics(0.4, q, 0, 0, p);
      assert.ok(m.M11 * m.M22 - m.M12 ** 2 > 0);
    }
  assert.ok(
    Math.abs(
      dynamics(0, 0, 0, 0, 2).g1 - dynamics(0, 0, 0, 0, 0).g1 - 2 * 9.81 * 0.9,
    ) < 1e-9,
  );
  assert.deepEqual(blend(0.5), [0.5, 1.875, 0]);
});
test("arm tracking responds to mismatch, limits and a step in payload", () => {
  const nominal = simulateArm("Computed torque", 2, 0, 150, 25);
  assert.ok(nominal.peak < 0.05);
  assert.ok(simulateArm("Computed torque", 2, 30, 150, 25).peak > nominal.peak);
  assert.ok(simulateArm("Computed torque", 5, 0, 150, 25).clipped > 0);
  for (const m of ["PID", "Computed torque", "Impedance"] as const) {
    const result = simulateArm(m, 2, 0, 150, 25, true, 0.1, 45, 1);
    assert.ok(result.points.flat().every(Number.isFinite));
    if (m === "Computed torque")
      assert.ok(
        result.peak < 5 &&
          result.peak2 < 5 &&
          result.maxAngle <= 60 &&
          !result.clipped,
      );
  }
});
test("preview, identification, nonlinear motion and sensor fusion", () => {
  const x = plan(8, 0.8);
  assert.ok(x[12] > plan(1, 0.8)[12]);
  assert.ok(x.every((v, i) => !i || Math.abs(v - x[i - 1]) <= 0.800001));
  const fit = fitStep(3, 1.5, 0);
  assert.ok(Math.abs(fit.fittedGain - 3) < 1e-6);
  assert.equal(fit.fittedTau, 1.5);
  const dropout = localize(4, 6, true);
  assert.ok(dropout.uncertainty[135] > localize(4, 6, false).uncertainty[135]);
  assert.ok(dropout.fused[200] < dropout.odom[200]);
  assert.ok(Math.hypot(...phaseTrace(2, 1).at(-1)!) < 1);
});

test("standalone interview bank links to real lessons and replaces template cards", () => {
  const all = lessons();
  assert.equal(bankQuestions.filter((b) => b.set === "Case study").length, 31);
  assert.ok(bankQuestions.filter((b) => b.set === "Classic").length >= 15);
  assert.equal(
    new Set(bankQuestions.map((b) => b.id)).size,
    bankQuestions.length,
  );
  assert.equal(
    new Set(bankQuestions.map((b) => b.q)).size,
    bankQuestions.length,
  );
  for (const b of bankQuestions) {
    assert.ok(
      all.some((l) => l.module === b.module && l.id === b.lesson),
      b.id,
    );
    assert.ok(b.answer.length > 120 && b.followUps.length >= 1, b.id);
    assert.ok(!isTemplateCard(b.q), b.id);
    if (b.set === "Case study") {
      assert.match(b.id, /^case-[a-z0-9-]+$/);
      assert.ok(b.followUps.length >= 2);
      for (const [prompt, answer] of b.followUps) {
        assert.ok(prompt.endsWith("?") && answer.length > 35, b.id);
      }
    }
  }
  const templates = all
    .flatMap((l) => l.cards)
    .filter((c) => isTemplateCard(c.q));
  assert.equal(templates.length, 100);
});
