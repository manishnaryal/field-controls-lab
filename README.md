# Field Controls Lab

A Next.js course in control systems with 100 lessons and a Robotics capstone across 14 modules. The map, interview path, simulators and review tools run on the local machine.

## Running locally

Use Node 24 and npm. In PowerShell from the extracted project directory, run `npm.cmd ci` on a fresh copy, then `npm.cmd run dev -- --hostname 127.0.0.1 --port 3000`. Open [the course](http://127.0.0.1:3000/). For a production build run `npm.cmd run build` followed by `npm.cmd start -- --hostname 127.0.0.1`.

- **Course** supports grid and list views, a suggested interview path and unrestricted module navigation. Ctrl+K searches lesson titles, formulas and interview cards.
- **Practice** includes the full question bank, a 31-question core set, spaced review, 90-second mock answers and four response plots. [Download the CSV](public/question-bank.csv).
- **Labs** opens the interactive models independently of the lessons. The original Master Lab is still at `/labs/real-world-pid`.
- **Cheat sheets** includes a print layout for each module. Use the browser print dialog to save a PDF.
- **Progress** is stored in localStorage under `field-controls-study-v1`. Opening the site at another origin or in another browser starts a separate record. The course has no server-side accounts or grade storage.

## Editing the course

Each activity is a trusted local MDX file in `content/<module>/`. Copy a file into a module, assign a unique filename and order, and edit its YAML header and MDX body. The body is the derivation, which can include headings, examples and Markdown. Keep the first two card entries complete, including plausible distractors. The lesson renderer supplies the ten blocks, revision view, numerical exercise, field link and progress controls.

For a new lesson, reuse a calculator key from [lib/models.ts](lib/models.ts) or add a new typed model there. The default calculation uses the two labeled engineering inputs. Specialized labs are in [Widget](components/Widget.tsx), [RobotLab](components/RobotLab.tsx) and [lib/simulations](lib/simulations). Keep the formula and units in sync with the exercise. The oral prompts in [lib/interviews.ts](lib/interviews.ts) are original material and are associated by model key. Refresh [the bank](public/question-bank.csv) with `npm.cmd run export:bank`. Production builds also regenerate it.

Use [lib/course.ts](lib/course.ts) to edit track order, books, prerequisites or module names. Reading references follow the supplied course blueprint and local Controls Mastery Path study plan. The reading guide maps codes to editions and lessons. No textbook PDFs are included. PI5 and PI9 are partial holdings, and the PI9 chapter is background on fluid properties. The teaching material and questions were written locally from those references. They are independent of the inaccessible Claude cloud files.

The simulations are teaching models. The generic explorers plot a relationship over a controlled range. The two-link arm uses rigid links, a point payload and numerical integration. Its pick-and-place report checks simulated joint limits, peak error and torque clipping. Treat its pass criterion as an exercise, never as hardware validation.

## Verification

Run `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` and `npm.cmd run test:routes` in order. The last command uses the production build on a temporary loopback port and checks all lessons, standalone simulators, module overviews, reference sheets and core pages. When extending the curriculum, update the counts in the course and route tests.

[Homepage artwork and generation prompt](docs/illustration.md)
