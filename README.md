# Field Controls Lab

A Next.js course in control systems with 115 lessons and a Robotics capstone across 15 modules. The [textbook curriculum](http://127.0.0.1:3000/library) adds 40 readings, 172 topic sections with worked exercises, and 38 interactive labs across F1–F6 and AT1–AT6. The map, interview path, simulators and review tools run on the local machine.

## Running locally

Use Node 24 and npm. In PowerShell from the extracted project directory, run `npm.cmd ci` on a fresh copy, then `npm.cmd run dev -- --hostname 127.0.0.1 --port 3000`. Open [the course](http://127.0.0.1:3000/). For a production build run `npm.cmd run build` followed by `npm.cmd start -- --hostname 127.0.0.1`.

- [Maths and physics prerequisites](http://127.0.0.1:3000/course/F-0) starts Foundations with 15 optional lessons. Use the module quiz to find gaps, or open **Review prerequisites** in a later lesson’s navigation to revisit a related example. Each refresher links forward to the applications it supports.
- **Books** follows the [assigned topics and chapter references](docs/curriculum-coverage.md). Search by book, topic or chapter. Choose a local PDF inside a reading to open the corresponding page. The selection lasts for the current tab session and the site never uploads the PDF. See the [F5 notebook run](docs/notebook-verification.md) for execution details.
- **Textbook problems** at [Practice by chapter](http://127.0.0.1:3000/practice/chapters) let you review the setup, enter numerical results and open worked solutions. Reading and exercise completion are saved separately from the original lesson scores.
- **Textbook labs** at [Labs by chapter](http://127.0.0.1:3000/labs/textbooks) include editable controls, CSV download of plotted values and settings, and a solve-time benchmark in AT1. The [Python workbook](public/practice/control-workbook.ipynb) uses NumPy and Matplotlib. The [MATLAB example](public/practice/flywheel_mpc.m) requires Optimization Toolbox and has not been run in MATLAB.
- **Lesson checks** pair a concept question with a numeric answer. The last activity in each module leads to a new application quiz, with feedback and links to revisit missed topics. Try [Root locus](http://127.0.0.1:3000/course/F-A/root-locus#lab), [Bode plots](http://127.0.0.1:3000/course/F-A/bode-plots#lab) or the [Classical control quiz](http://127.0.0.1:3000/course/F-A?quiz=1#module-quiz).
- **Course** supports grid and list views, a suggested interview path and unrestricted module navigation. Ctrl+K searches lesson titles, formulas and interview cards.
- **Practice** includes the full question bank, a 31-question core set, spaced review, 90-second mock answers and four response plots. [Download the CSV](public/question-bank.csv).
- **Labs** opens the interactive models independently of the lessons. The original Master Lab is still at `/labs/real-world-pid`.
- **Cheat sheets** includes a print layout for each module. Use the browser print dialog to save a PDF.
- **Progress** is stored in localStorage under `field-controls-study-v1`. Opening the site at another origin or in another browser starts a separate record. The course has no server-side accounts or grade storage.

## Editing the course

Each activity is a trusted local MDX file in `content/<module>/`. Copy a file into a module, assign a unique filename and order, and edit its YAML header and MDX body. Use five `##` headings for Foundations lessons, covering a starting question, explanation, maths, worked table and follow-up question with a solution. Other tracks use three headings for the introduction, explanation and example. The F-0 `applications` list holds later lesson IDs and creates return links automatically. Use `$...$` for inline math and `tex` in the header for the typeset formula. The `formula` string supports plain-text search. Set `bridges` to two reading IDs with one-based section numbers, such as `limits.4 frequency.1`. The reader adds return links automatically. Keep the first two card entries and add a distinct `challenge` with a question, answer, two distractors and an explanation for the module quiz.

For a new lesson, reuse a calculator key from [lib/models.ts](lib/models.ts) or add a new typed model there. The default calculation uses the two labeled engineering inputs. Specialized labs are in [Widget](components/Widget.tsx), [RobotLab](components/RobotLab.tsx) and [lib/simulations](lib/simulations). Keep the formula and units in sync with the exercise. The oral prompts in [lib/interviews.ts](lib/interviews.ts) are original material and are associated by model key. Refresh [the bank](public/question-bank.csv) with `npm.cmd run export:bank`. Production builds also regenerate it.

Use [lib/course.ts](lib/course.ts) to edit track order, books, prerequisites or module names. Reading references follow the supplied course blueprint and local Controls Mastery Path study plan. The reading guide maps codes to editions and lessons. No textbook PDFs are included. PI5 and PI9 are partial holdings, and the PI9 chapter is background on fluid properties. The teaching material and questions were written locally from those references. They are independent of the inaccessible Claude cloud files.

The simulations are teaching models. The [course experiments](lib/lesson-labs/index.ts) use labelled controls and plots to compare responses, track motion and test predictions. Add a model there, connect a matching textbook experiment or implement a dedicated interactive view in the lesson widget. The two-link arm uses rigid links, a point payload and numerical integration. Its pick-and-place report checks simulated joint limits, peak error and torque clipping. Treat its pass criterion as an exercise, never as hardware validation.

## Editing textbook material

Each reading in [the curriculum directory](curriculum) corresponds to one entry in [the curriculum index](lib/curriculum.ts). Start a section with `## Title | Reference · PDF 123` or the relevant notebook reference. Separate paragraphs with blank lines and use KaTeX for math. Every section has one worked exercise. Use `? Prompt | value~tolerance | Solution` for a numerical question and leave the answer blank for a reviewed explanation. Add a lab using `@ experimentName` from [the experiment registry](lib/studies/index.ts). Use `+ lesson-slug` for an earlier lesson widget.

Run `npm.cmd run export:study` to regenerate the coverage guide and workbook. The workbook includes the Python snippets from the readings and numerical checks. Run its cells in order after changing those examples. The production build also refreshes these artifacts.

## Verification

Run `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` and `npm.cmd run test:routes` in order. The last command uses the production build on a temporary loopback port and checks all lessons, standalone simulators, module overviews, reference sheets and core pages. When extending the curriculum, update the counts in the course and route tests.

[Homepage artwork and generation prompt](docs/illustration.md)
