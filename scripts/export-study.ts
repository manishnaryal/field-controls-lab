import { writeFileSync } from "node:fs";
import { books, units } from "../lib/curriculum";
import { labLinks, studyText } from "../lib/book-content";
import { groups, markdownCredit, sources } from "../lib/sources";

const home = "http://127.0.0.1:3000";
const sections = units.flatMap((u) => studyText(u).sections);
const labs = labLinks();
const references = [
  "# Sources and credits",
  "",
  "Use the codes beside lessons, questions and formulas to find their related reading. The [chapter guide](curriculum-coverage.md) gives page and chapter references. PDF pages count from the cover and may differ from printed page numbers. F5 uses notebook numbers.",
  "",
  "Field Controls Lab used AI assistance in planning, writing and programming. The course includes its own exercises, simulations and [Python workbook](../public/practice/control-workbook.ipynb). The cited books and external notebooks remain with their authors and publishers.",
];
for (const group of groups) {
  references.push("", "## " + group.name);
  for (const [code, source] of Object.entries(sources)) {
    if (!code.startsWith(group.prefix)) continue;
    references.push("", "### " + code, "", markdownCredit(code));
    const more = source.further;
    if (more)
      references.push(
        "",
        "Further reading on " +
          more.topic +
          " · [" +
          more.work +
          "](" +
          more.url +
          ").",
      );
  }
}
references.push(
  "",
  "## Reuse and attribution",
  "",
  "Check each work’s terms before copying or adapting it. A citation alone grants no rights. The F5 repository includes differing license statements. See the [notebook execution notes](notebook-verification.md). The [project terms](../LICENSE) cover original work and [third-party notices](../THIRD_PARTY.md) identify software, fonts and artwork.",
  "",
);
writeFileSync("docs/sources.md", references.join("\n"));
const lines = [
  "# Textbook curriculum coverage",
  "",
  "[Sources and credits](sources.md) lists the authors, editions and links for each reading code. The practice problems and solutions were written for Field Controls Lab.",
  "",
  "This guide follows the assigned chapter ranges and topic list for F1–F6 and AT1–AT6. The original industry lessons remain in the course map. Start the local website to follow these links.",
  "",
  "[" +
    units.length +
    " readings](" +
    home +
    "/library) · [" +
    sections.length +
    " practice problems](" +
    home +
    "/practice/chapters) · [" +
    labs.length +
    " interactive labs](" +
    home +
    "/labs/textbooks)",
  "",
  "Each section ends with a practice question and a worked solution. PDF page references count from the cover of the supplied edition. F5 follows the notebook numbers. The two MPC readings share the same benchmark. The lab directory lists it once.",
  "",
  "The original [practice workbook](../public/practice/control-workbook.ipynb) uses NumPy and Matplotlib. The [F5 execution notes](notebook-verification.md) document the separate runs of the supplied notebooks. The [flywheel controller](../public/practice/flywheel_mpc.m) was [checked in GNU Octave](accuracy.md). The browser lab and standalone Octave script use the same plant and limits.",
];
for (const book of books) {
  lines.push("", "## " + book.code + " · " + book.title, "");
  for (const u of book.units) {
    const reading = studyText(u);
    lines.push(
      "### [" + u.ref + " · " + u.title + "](" + home + u.href + ")",
      "",
      u.topics,
      "",
    );
    for (const s of reading.sections) {
      lines.push(
        "- [" +
          s.title +
          "](" +
          home +
          u.href +
          "#" +
          s.anchor +
          ") · " +
          s.ref,
      );
      for (const b of s.blocks.filter((v) => v.startsWith("@ "))) {
        const id = b.slice(2),
          lab = labs.find((l) => l.id === id)!;
        lines.push(
          "  - [Lab · " + lab.name + "](" + home + u.href + "#lab-" + id + ")",
        );
      }
    }
    lines.push(
      "",
      "[Practice this reading](" +
        home +
        "/practice/chapters?book=" +
        u.book +
        "#" +
        u.id +
        ")",
      "",
    );
  }
}
writeFileSync("docs/curriculum-coverage.md", lines.join("\n"));

const cells: object[] = [];
function cell(kind: "markdown" | "code", source: string) {
  cells.push({
    cell_type: kind,
    id: "controls-" + cells.length,
    metadata: {},
    source: source.trim().split(/(?<=\n)/),
    ...(kind === "code" ? { execution_count: null, outputs: [] } : {}),
  });
}
function snippets(id: string) {
  const u = units.find((v) => v.id === id)!;
  return studyText(u).sections.flatMap((s) =>
    s.blocks
      .filter((b) => b.startsWith("~~~"))
      .map((b) => b.slice(3, -3).trim()),
  );
}
function exercise(id: string, task: string, code: string) {
  const u = units.find((v) => v.id === id)!;
  cell(
    "markdown",
    "## " +
      u.book +
      " · " +
      u.title +
      "\n\n" +
      task +
      "\n\nRelated reading · " +
      u.ref +
      " · " +
      markdownCredit(u.book) +
      "\n\n[Open the reading on the local site](" +
      home +
      u.href +
      ")",
  );
  cell("code", code);
}
cell(
  "markdown",
  "# Field Controls Lab · numerical workbook\n\nRun these original exercises in order with Python 3, NumPy and Matplotlib. Each baseline includes a check. Predict the outcome before running, then duplicate the cell to test a change without modifying the baseline. All records are synthetic.",
);
cell(
  "code",
  `import numpy as np
import matplotlib.pyplot as plt
from math import exp, log
np.set_printoptions(precision=4, suppress=True)`,
);
exercise(
  "transforms",
  "Verify the step sequence by hand. Then move the recording line below the state update and explain the time shift.",
  `${snippets("transforms")[0]}
assert np.allclose(record, [0, 1, 1.5, 1.75, 1.875, .9375])`,
);
exercise(
  "sampling",
  "Emulate a continuous PI controller on a held first-order plant. Repeat at twice the period after recomputing the Tustin coefficients.",
  `reference, measurement = 1., 0.
old_e, old_u = 0., 0.
a = exp(-10*.05)
trace = []
for _ in range(120):
    ${snippets("sampling")[0].replaceAll("\n", "\n    ")}
    trace.append((measurement,u))
    measurement = a*measurement+(1-a)*u
assert abs(measurement-1) < .001
plt.plot(.05*np.arange(len(trace)),trace)
plt.legend(['Output','Command'])
plt.xlabel('Time (s)')
plt.show()`,
);
exercise(
  "implementation",
  "Drive the PI-D routine into saturation for four samples. Compare the stored integral with and without the back-calculation term.",
  `${snippets("implementation")[0]}
state = (0.,0.,0.)
for _ in range(4):
    applied, state = tick(24,0,8,.02,10,state)
    print(applied, state)
assert applied == 10 and state[2] < 0`,
);
exercise(
  "motor",
  "Check the exact sampled reference tracking at 20 ms. Then simulate an unplanned load by subtracting one volt from the plant input.",
  `${snippets("motor").join("\n\n")}
speed = 0.
for k in range(50):
    r, rn = min(24,.8*k), min(24,.8*(k+1))
    volts = command(speed,r,rn,.02)
    speed = exp(-.1)*speed + 4*(1-exp(-.1))*volts
    assert abs(speed-rn) < 1e-9
print('First voltage',command(0.,0.,.8,.02))
print('Initial continuous acceleration',continuous_rhs(0.,0.))`,
);
exercise(
  "regulator",
  "Run a Kalman filter and LQR together. Add a resisting load after 1.2 s. Change the estimator and regulator weights separately.",
  `${snippets("regulator").join("\n\n")}
a = exp(-.1)
b = 4*(1-a)
K = lqr(a,b)
assert abs(a-b*K) < 1
rng = np.random.default_rng(8)
x, prior, P = 0., 0., 9.
trace = []
for i in range(126):
    y = x + rng.normal()
    r,rn = min(24,.8*i),min(24,.8*(i+1))
    u,prior,P = tick(y,prior,P,r,rn,K,a,b,.09,1.)
    trace.append((x,r,u))
    x = a*x+b*(u-float(i>=60))+.12*rng.normal()
    assert P >= 0 and abs(u) <= 12
fig,axes = plt.subplots(2,1,sharex=True)
axes[0].plot(np.arange(126)*.02,np.array(trace)[:,:2])
axes[0].legend(['Actual','Reference'])
axes[0].set_ylabel('Speed (rad/s)')
axes[1].plot(np.arange(126)*.02,np.array(trace)[:,2])
axes[1].set(xlabel='Time (s)',ylabel='Voltage (V)')
plt.show()`,
);
exercise(
  "belief",
  "Predict motion around the three-cell track and condition on a flash. Try an uninformative likelihood and check that the prediction is unchanged by the observation.",
  `${snippets("belief")[0]}
print('Posterior',posterior)
assert np.isclose(sum(posterior),1.)
assert np.isclose(posterior[0],.252/.37)`,
);
exercise(
  "tracking",
  "Estimate velocity from position. Introduce a missing packet, then compare the normalized innovation statistics before and after the gap.",
  `${snippets("tracking")[0]}
rng = np.random.default_rng(3)
x,P = np.zeros(2),4*np.eye(2)
innovations = []
for k in range(100):
    y = None if k == 45 else .2*k+.6*rng.normal()
    x,P,nu = step(x,P,y)
    if nu is not None:
        innovations.append(nu)
    assert np.linalg.eigvalsh(P).min() >= -1e-10
print('Position and speed',x)
print('Mean NIS',np.mean(np.square(innovations)))
assert len(innovations)==99`,
);
exercise(
  "smoothing",
  "Save the complete forward pass and revisit it backwards. The smoother can use future observations. Compare the end values and test covariance reduction over the full record.",
  `${snippets("smoothing")[0]}
rng = np.random.default_rng(16)
truth = [0.]
for _ in range(99):
    truth.append(.96*truth[-1] + .3*rng.normal())
truth = np.asarray(truth)
y = truth+.8*rng.normal(size=len(truth))
mf,pf,ms,ps = reconstruct(y)
assert ms[-1] == mf[-1] and np.all(ps <= pf+1e-12) and np.all(ps>=0)
print('Filtered and smoothed RMSE',[np.sqrt(np.mean((v-truth)**2)) for v in (mf,ms)])
plt.plot(truth)
plt.plot(mf)
plt.plot(ms)
plt.legend(['Truth','Forward filter','RTS'])
plt.xlabel('Sample')
plt.show()`,
);
exercise(
  "discovery",
  "Fit a sparse equation for state increments. Add sensor noise and reduce the training amplitude. Check which term disappears first.",
  `${snippets("discovery")[0]}
rng = np.random.default_rng(44)
u = rng.uniform(-1,1,600)
x = [0.]
for command_u in u:
    x.append(.82*x[-1]+.25*command_u-.14*x[-1]**3)
y = np.asarray(x[:-1])
library = np.column_stack([y,u,y*y,y*u,u*u,y**3])
weights = sparse_fit(library,np.diff(x),.035)
print('Terms x, u, x², xu, u², x³',weights)
assert np.allclose(weights,[-.18,.25,0,0,0,-.14])`,
);
cell(
  "markdown",
  "## Bring a website experiment into Python\n\nUse Download CSV in any textbook lab. Put the file next to this notebook, change the filename below and uncomment the final call. Each series keeps its own sample grid. For Nyquist data, the horizontal coordinate is the contour angle in degrees.",
);
cell(
  "code",
  `import csv
def read_lab(path):
    with open(path,encoding='utf-8-sig',newline='') as f:
        rows = list(csv.DictReader(f))
    print('Settings', {k:v for k,v in rows[0].items() if k not in ('Axis','Series','X','Y')})
    return rows
# rows = read_lab('mpc-traces.csv')`,
);
const notebook = {
  nbformat: 4,
  nbformat_minor: 5,
  metadata: {
    kernelspec: {
      name: "python3",
      display_name: "Python 3",
      language: "python",
    },
  },
  cells,
};
writeFileSync(
  "public/practice/control-workbook.ipynb",
  JSON.stringify(notebook, null, 1) + "\n",
);
console.log(
  "Exported " +
    sections.length +
    " study sections and " +
    cells.length +
    " workbook cells.",
);
