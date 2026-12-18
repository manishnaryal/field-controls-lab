# Field Controls Lab

**An interactive control systems course for engineering students, practicing engineers and interview candidates.** Work through a calculation, change a parameter in the browser and see how the machine responds.

[Run locally](#running-locally) · [First experiment](#first-experiment) · [Course map](#course-map) · [Practice files](#practice-files) · [Verification](#verification)

**Why does a camera commanded to turn 10° swing past 12°?** In the root locus lab, you can move the motor’s poles, watch the response change and find the gain that eliminates overshoot.

![Root locus lab at gain 5 and pole rate 2, showing poles at −1 ± 2j, with the course lessons on the left and the current lesson outline on the right](docs/course-preview.jpg)

[Read the camera example](content/F-A/root-locus.mdx) · [Inspect the motor model](lib/simulations/classical.ts) · [Browse the textbook curriculum](docs/curriculum-coverage.md)

## Running locally

Use **Node.js 26 or 24** and **npm 11 or later**. The course runs on your computer without an account, API key or environment file. Only the standalone exercises need Python or GNU Octave.

Use a browser that supports [Tailwind CSS 4](https://tailwindcss.com/docs/upgrade-guide#browser-requirements). The course colors and card shadow are defined in [app/globals.css](app/globals.css). Use slash notation such as `bg-signal/10` for translucent colors.

1. Clone the repository, or use **Code → Download ZIP** on GitHub and extract it into its own folder.

   ```sh
   git clone https://github.com/manishnaryal/field-controls-lab.git
   cd field-controls-lab
   ```

2. From the folder containing `package.json`, install the locked dependencies, including development tools, and start the local server.

   ```sh
   npm ci
   npm run dev -- --hostname 127.0.0.1 --port 3000
   ```

3. Open **[Field Controls Lab](http://127.0.0.1:3000/)**. Keep the terminal running while you study. The lesson, quiz and lab links below use this local server.

<details>
<summary>Windows setup, port conflicts and production mode</summary>

- The commands were tested on Windows. If PowerShell blocks npm scripts, use `npm.cmd` in place of `npm`.
- If port 3000 is busy, change the port in the command and in local links. Each port has its own progress record.
- Installation and audit use the npm registry. Once installed, the local server provides lessons, fonts, search and simulations. There is no offline page cache. If the search index fails to load, you can still search module and lesson names.
- To disable Next.js tool telemetry, set `NEXT_TELEMETRY_DISABLED=1` in your shell.

For a production run, stop the development server with **Ctrl+C**, then run the following commands.

```sh
npm run build
npm start -- --hostname 127.0.0.1 --port 3000
```

</details>

## First experiment

Open the [root locus lab](http://127.0.0.1:3000/course/F-A/root-locus#lab). Leave **Pole rate p** at 2. Watch the pole markers and the position plot together as you switch between these settings.

| Select | Loop gain K | What to look for |
| --- | --- | --- |
| **Before meeting** | 0.5 | Two real poles. The camera approaches its target slowly. |
| **Meet** | 1 | Both poles meet at −1. This is the fastest response without overshoot for this model at this pole rate. |
| **After meeting** | 5 | The poles split to −1 ± 2j. The camera overshoots by about 20.8% and settles back. |

The plot uses a unit step. For a 10° command, the same 20.8% overshoot gives a first peak of **12.08°**. Now set **p** to 4. Predict the new meeting gain before selecting **Meet**.

<details>
<summary>Check your prediction</summary>

The poles meet when `K = p² / 4`. At `p = 4`, the meeting gain is **4** and both poles are at **−2**. Doubling the pole rate quadruples the meeting gain. The response begins to ring just above it.

</details>

## Course map

The course includes **115 lessons and one robotics capstone across 15 modules**. Start anywhere, or use the module quizzes to find topics worth revisiting.

| Track | Modules | Try it |
| --- | --- | --- |
| **Foundations** | Maths and physics, classical control, feedback, digital control and state estimation | [Calibrate a tank gauge](http://127.0.0.1:3000/course/F-0/units-and-algebra#lab) or [explore Bode plots](http://127.0.0.1:3000/course/F-A/bode-plots#lab). |
| **Advanced theory** | Model predictive control (MPC), optimal control, nonlinear systems, robust multivariable control and system identification | [Explore MPC and optimal control](http://127.0.0.1:3000/course/AT-A), then compare the browser and Octave solvers. |
| **Practice and industry** | Vehicle dynamics, practical design, industrial PID, diagnosis and safety, robotics and hydraulics | [Tune a PID loop](http://127.0.0.1:3000/labs/real-world-pid) or [test a robot arm with a payload](http://127.0.0.1:3000/course/PI-E/capstone#lab). |

- **New to controls?** The [15 prerequisite lessons](http://127.0.0.1:3000/course/F-0) cover the maths and physics used later. In the tank exercise, a gauge reads 1 V when empty and gains 0.04 V per centimetre. Move the level from 50 to 75 cm and check that the reading changes from 3 to 4 V.
- **Studying from a book?** Follow [40 readings](http://127.0.0.1:3000/library), solve [172 chapter problems](http://127.0.0.1:3000/practice/chapters) with worked solutions and run [38 textbook labs](http://127.0.0.1:3000/labs/textbooks). Use your own PDF to jump to a cited page. See the [editions and sources](docs/sources.md).
- **Preparing for an interview?** Open [Practice](http://127.0.0.1:3000/practice) and choose **Core interview set**. Its 77 questions include 31 oral prompts, 31 case studies and 15 classic questions. Try a 90-second answer, compare your reasoning with the solution and schedule a review.

Use **Ctrl+K** or **⌘K** to search lessons, formulas and interview cards. The left menu changes lessons and the right menu jumps between sections. On small screens both menus sit above the lesson. Test yourself with the [classical control quiz](http://127.0.0.1:3000/course/F-A?quiz=1#module-quiz) or print a [module cheat sheet](http://127.0.0.1:3000/cheat-sheets).

## Practice files

These files are part of the repository. You can inspect them without starting the website.

| File | How to use it |
| --- | --- |
| [Question bank · CSV](public/question-bank.csv) | Filter all 210 questions by module or set. Each row includes an answer, explanation and lesson path. |
| [Control workbook · Jupyter](public/practice/control-workbook.ipynb) | Run the cells in order with Python, NumPy and Matplotlib. The [F5 notebook notes](docs/notebook-verification.md) cover separate textbook examples. |
| [Flywheel controller · GNU Octave](public/practice/flywheel_mpc.m) | Run the [single-step example](docs/accuracy.md#flywheel-controller) with the built-in `qp` solver, then compare 100 voltage commands with the browser lab. |

The flywheel exercise supports **GNU Octave and the browser**. MATLAB and Simulink are outside the tested scope. Textbook PDFs and third-party notebooks are excluded.

## Privacy and accuracy

**Progress stays in your browser.** The course saves answers, scores, the study path, revision setting, last lesson and review schedule in local storage under `field-controls-study-v1`. Anyone using the same browser profile and site origin can see them. To remove the record, open [My progress](http://127.0.0.1:3000/progress), select **Clear course progress** and confirm. Clearing site data or losing the profile also removes progress. There is no cloud backup. If storage fails, check the warning before closing the tab.

**PDFs stay on your device.** The reader uses temporary browser URLs. Select **Forget** or reload the tab to release them. Downloaded files remain on disk. Search terms and answers are evaluated locally. The course server receives page, asset and search index requests and its operator may see requested URLs. The app has no analytics service or email sign-up. Keep private files outside the project, especially outside `public/`.

**Use the simulations for study.** The [numerical checks](docs/accuracy.md) compare a step response with an independent integrator and a flywheel controller with GNU Octave. The robot arm model uses rigid links and a point payload. Passing a simulated move checks the exercise limits only. Hardware performance and safety require separate validation.

## Verification

The app uses Next.js, React and TypeScript. Lessons are written in MDX with KaTeX equations. After `npm ci`, run these checks from a Git checkout.

```sh
npm run check:files
npm run lint
npm test
npm run check:accuracy
npm run build
npm run test:routes
npm audit
```

The file check uses Git metadata. The route checks start the production build on a temporary loopback port. For the optional solver comparison, put `octave-cli` on your PATH and run `npm run check:flywheel`.

`npm run lint` runs ESLint 10 across JavaScript and TypeScript, then the Next.js Core Web Vitals rules. The [Next.js lint workspace](tools/next-lint/package.json) keeps ESLint 9 for the import, React and accessibility plugins that still require it. A single `npm ci` installs both from the root lockfile. Use `npm ls --all` to check for conflicting peers.

CI builds and tests the course on both supported Node.js versions. The lockfile includes Node 26 declarations. To reproduce the Node 24 compatibility check, use Node 24 and run `npm install --no-save --ignore-scripts @types/node@24.19.5` after `npm ci`. This checks that the code still compiles against the older API. Another `npm ci` restores the locked declarations.

<details>
<summary>Editing the course</summary>

Only edit or run trusted MDX. The server compiles and executes it.

1. **Choose a module.** [Course definitions](lib/course.ts) set track order, module names, prerequisites and books. Copy an activity in [content](content) into the target module. Give it a unique filename and order.
2. **Write the lesson.** Edit the YAML header and MDX body. Foundations uses five level-two headings for the opening question, explanation, maths, worked table and follow-up with a solution. Other tracks use three for the introduction, explanation and example. Use `$...$` for inline maths, `tex` for the displayed equation and `formula` for plain-text search.
3. **Connect the material.** Set `bridges` to two reading IDs with one-based section numbers, such as `limits.4 frequency.1`. In F-0, `applications` lists later lesson IDs. The reader builds return links. Keep the first two cards and write a distinct module `challenge` with a question, answer, two distractors and an explanation.
4. **Check the model.** Reuse a [calculator key](lib/models.ts) or add a typed model with two labelled inputs. Keep units and equations consistent. See the [lesson labs](lib/lesson-labs/index.ts), [widget](components/Widget.tsx), [robot arm](components/RobotLab.tsx) and [simulation code](lib/simulations).
5. **Refresh practice.** [Oral prompts](lib/interviews.ts) use model keys. [Cases and classic questions](lib/question-bank.ts) link to lessons. Run `npm run export:bank` to update the CSV.

</details>

<details>
<summary>Editing textbook material and generated files</summary>

Each [reading](curriculum) has an entry in the [curriculum index](lib/curriculum.ts). Use blank lines between paragraphs and KaTeX for maths. Give each section one worked exercise.

- Begin with `## Title | Reference · PDF 123` or a notebook reference.
- Write `? Prompt | value~tolerance | Solution` for a numerical exercise. Leave the answer field blank for a reviewed explanation.
- Use `@ experimentName` for a lab from the [experiment registry](lib/studies/index.ts) or `+ lesson-slug` to reuse an earlier lesson widget.

Run `npm run export:study` to regenerate the coverage guide and Python workbook. After changing an example, execute the workbook cells in order.

Production builds also refresh those files, the question bank and the [step response diagram](docs/illustration.md). Review generated changes alongside their sources. The Octave controller is maintained directly. Generated third-party notices depend on the installation and are excluded from Git.

</details>

## Rights and participation

Find the authors, editions and links behind each reading code in [Sources and credits](docs/sources.md) or [open the course credits locally](http://127.0.0.1:3000/credits). We used AI assistance in course planning, writing and development. The exercises and simulations were created for Field Controls Lab. The references identify related reading.

**All rights reserved** for original software and course materials. See the [license](LICENSE) and [third-party sources and notices](THIRD_PARTY.md).

Read the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md) before proposing changes. Report security issues [privately](SECURITY.md).
