# Field Controls Lab

Learn control systems by changing a model and comparing the result with a calculation. The course is for engineering students, controls practitioners and interview candidates. It includes 115 lessons and a robotics capstone across 15 modules. The [textbook curriculum](http://127.0.0.1:3000/library) adds 40 readings, 172 worked exercises and 38 interactive labs.

![Root locus lab showing two closed-loop poles, gain and pole-rate sliders, the course list on the left and lesson sections on the right](docs/course-preview.jpg)

The preview shows [Root locus](http://127.0.0.1:3000/course/F-A/root-locus#lab) with a loop gain of 5 and pole rate of 2. Select **Meet** to see where the two poles come together.

For a first experiment, open [Calibrate a tank gauge](http://127.0.0.1:3000/course/F-0/units-and-algebra#lab). With a 1 V empty reading and sensitivity of 0.04 V/cm, a 50 cm water level produces 3 V. Move the height to 75 cm and predict the reading before checking the simulated gauge. It should show 4 V. Use the left list to change lessons and the right outline to jump to the worked example. On narrow screens both menus are above the lesson.

## Running locally

Use Node.js 24 and npm 11. Start from an authorized source ZIP extracted into its own folder, or clone an existing copy with `git clone --no-local "<path-to-repository>" field-controls-lab`. Open the folder containing `package.json`. If you obtained the source from GitHub, use the clone URL shown under **Code** in the repository.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open [the course](http://127.0.0.1:3000/). Use `npm.cmd` in PowerShell if script execution is disabled. For a production run, stop the development server, run `npm run build` and then `npm start -- --hostname 127.0.0.1 --port 3000`. If the port is busy, choose another port and adjust the local links. A different port has separate progress.

The instructions were tested on Windows. The npm scripts use Node.js and require no browser extensions or user account. Install dependencies with development tools included. No API keys or environment file are needed. Set `NEXT_TELEMETRY_DISABLED=1` in your shell to disable Next.js tool telemetry. Installation and audit use the npm registry. After installation, reading, search, simulations, fonts and practice use the local server. Keep it running. The site has no offline page cache. If the search index is unavailable, local module and lesson names remain searchable.

## Using the course

- [Maths and physics prerequisites](http://127.0.0.1:3000/course/F-0) starts Foundations with 15 optional lessons. Try the module quiz to find gaps, or open **Review prerequisites** in a later lesson’s navigation.
- **Books** follows the [assigned topics and chapter references](docs/curriculum-coverage.md). Search by book, topic or chapter. Choose a local PDF inside a reading to open the corresponding page. The selection lasts for the current tab session and the site never uploads the PDF. See the [F5 notebook run](docs/notebook-verification.md) for execution details.
- **Textbook problems** at [Practice by chapter](http://127.0.0.1:3000/practice/chapters) let you review the setup, enter numerical results and open worked solutions. Reading and exercise completion are saved separately from the original lesson scores.
- **Textbook labs** at [Labs by chapter](http://127.0.0.1:3000/labs/textbooks) include editable controls, CSV download of plotted values and settings, and a solve-time benchmark in AT1. The [Python workbook](public/practice/control-workbook.ipynb) uses NumPy and Matplotlib. The [flywheel example](public/practice/flywheel_mpc.m) runs in GNU Octave with the built-in `qp` solver. See [setup and validation](docs/accuracy.md#flywheel-controller) for this standalone exercise and the browser comparison.
- **Lesson checks** pair a concept question with a numeric answer. The last activity in each module leads to a new application quiz, with feedback and links to revisit missed topics. Try [Root locus](http://127.0.0.1:3000/course/F-A/root-locus#lab), [Bode plots](http://127.0.0.1:3000/course/F-A/bode-plots#lab) or the [Classical control quiz](http://127.0.0.1:3000/course/F-A?quiz=1#module-quiz).
- **Course** supports grid and list views, a suggested interview path and unrestricted module navigation. Ctrl+K searches lesson titles, formulas and interview cards.
- **Practice** has 210 questions, spaced review, 90-second mock answers and four diagnostic plots. The **Core interview set** filter selects 77 questions, including 31 oral prompts, 31 case studies and 15 classic questions. [Download the CSV](public/question-bank.csv).
- **Labs** opens the interactive models independently of the lessons. The original Master Lab is still at `/labs/real-world-pid`.
- **Cheat sheets** includes a print layout for each module. Use the browser print dialog to save a PDF.
- **Progress** is stored in localStorage under `field-controls-study-v1`. Opening the site at another origin or in another browser starts a separate record. The course has no server-side accounts or grade storage.

## Editing the course

Each activity is a trusted local MDX file in `content/<module>/`. Copy a file into a module, assign a unique filename and order, and edit its YAML header and MDX body. Use five `##` headings for Foundations lessons, covering a starting question, explanation, maths, worked table and follow-up question with a solution. Other tracks use three headings for the introduction, explanation and example. The F-0 `applications` list holds later lesson IDs and creates return links automatically. Use `$...$` for inline math and `tex` in the header for the typeset formula. The `formula` string supports plain-text search. Set `bridges` to two reading IDs with one-based section numbers, such as `limits.4 frequency.1`. The reader adds return links automatically. Keep the first two card entries and add a distinct `challenge` with a question, answer, two distractors and an explanation for the module quiz.

For a new lesson, reuse a calculator key from [lib/models.ts](lib/models.ts) or add a new typed model there. The default calculation uses the two labeled engineering inputs. Specialized labs are in [Widget](components/Widget.tsx), [RobotLab](components/RobotLab.tsx) and [lib/simulations](lib/simulations). Keep the formula and units in sync with the exercise. The oral prompts in [lib/interviews.ts](lib/interviews.ts) are original material and are associated by model key. The [standalone case studies and classic questions](lib/question-bank.ts) link to individual lessons. Refresh [the bank](public/question-bank.csv) with `npm.cmd run export:bank`. Production builds also regenerate it.

Use [lib/course.ts](lib/course.ts) to edit track order, books, prerequisites or module names. The reading guide maps codes to editions and lessons. No textbook PDFs are included. Some references cover selected chapters only.

The simulations are teaching models. The [course experiments](lib/lesson-labs/index.ts) use labelled controls and plots to compare responses, track motion and test predictions. Add a model there, connect a matching textbook experiment or implement a dedicated interactive view in the lesson widget. The two-link arm uses rigid links, a point payload and numerical integration. Its pick-and-place report checks simulated joint limits, peak error and torque clipping. Treat its pass criterion as an exercise, never as hardware validation.

## Editing textbook material

Each reading in [the curriculum directory](curriculum) corresponds to one entry in [the curriculum index](lib/curriculum.ts). Start a section with `## Title | Reference · PDF 123` or the relevant notebook reference. Separate paragraphs with blank lines and use KaTeX for math. Every section has one worked exercise. Use `? Prompt | value~tolerance | Solution` for a numerical question and leave the answer blank for a reviewed explanation. Add a lab using `@ experimentName` from [the experiment registry](lib/studies/index.ts). Use `+ lesson-slug` for an earlier lesson widget.

Run `npm.cmd run export:study` to regenerate the coverage guide and workbook. The workbook includes the Python snippets from the readings and numerical checks. Run its cells in order after changing those examples. The production build also refreshes these artifacts.

## Privacy and accuracy

Anyone sharing the same browser profile and site origin can view your saved course progress, answer results, study path, revision setting, last lesson and review schedule. Use **My progress → Clear course progress** and confirm to erase this record. Clearing site data or losing the profile also loses progress. There is no cloud backup. If storage cannot be read or written, check the warning on the progress page before leaving the tab. PDF choices use temporary browser URLs. Use **Forget** or reload the tab to release them. Downloaded files remain on your device.

The browser requests pages, assets and the search index from the course server. Search terms and quiz answers are evaluated locally. Server operators may see requested URLs. The app has no analytics service or email sign-up. Keep private files outside the project, especially outside `public/`. See [security guidance](SECURITY.md).

Use simulated results for study only. The [numerical comparison](docs/accuracy.md) checks a particular step response against an independent integrator. It does not validate a real controller, safety system or every simulation.

## Verification

After `npm ci`, run these from a Git checkout.

```sh
npm run check:files
npm run lint
npm test
npm run check:accuracy
npm run build
npm run test:routes
npm audit
```

The file check needs Git metadata. The route checks start the production build on a temporary loopback port. Builds regenerate the tracked question bank, [step response diagram](docs/illustration.md), coverage guide and Python workbook. The flywheel script is tracked source. Its optional `npm run check:flywheel` test requires `octave-cli` on PATH. Generated third-party notices are installation-specific and excluded from Git. If tracked outputs change, review the source and regenerated diff together. Only trusted contributors should edit the executable MDX.

## Rights and participation

All rights reserved for original materials. See [LICENSE](LICENSE), [third-party sources and notices](THIRD_PARTY.md), [contribution guidance](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).
