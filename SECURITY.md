# Reporting a security problem

This local course has no public reporting endpoint or hosted support service. For a private copy, contact the maintainer through the same private channel used to arrange access. A public release requires a verified private reporting route first.

Do not post a vulnerability, token, notebook with output, browser profile or real machine log in an issue or pull request. Share the affected revision, a description of the impact and the smallest synthetic example needed to reproduce the problem. Redact names and local paths.

## Trust boundary

- Run reviewed code and content on loopback. Lesson MDX is compiled and executed by the server. Review changes to MDX, dependencies, workflows and export scripts before running them.
- Keep private PDFs, credentials and learner records outside the checkout. Files placed under `public/` can be served to visitors.
- Use the checked-in lockfile and run `npm audit` as part of verification. Check for newer advisories before sharing a build.
- The current revision is the only maintenance target. No long-term support or response time is promised.
