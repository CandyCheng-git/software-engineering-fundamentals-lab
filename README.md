# Software Engineering Fundamentals Lab

A concise reference for correcting technical misunderstandings and reviewing the right answers quickly.

## Start Here

Open [REVIEW.md](REVIEW.md) for 15 short answers covering calculation logic, Python numbers, HTTP, SQL, JavaScript, storage, performance, and browser navigation.

Open [TAX_EXERCISES.md](notes/01-calculations/TAX_EXERCISES.md) for three short questions using simplified interview assumptions: contributions tax, progressive income tax, and a levy follow-up. Includes typed function signatures and the five-bracket exercise table.

The solutions are in [tax_exercises.py](notes/01-calculations/tax_exercises.py): one function per question in a single file, so question 3 can reuse question 2. From the project root, run `python notes/01-calculations/tax_exercises.py`.

Read [Tax code explained simply](notes/01-calculations/TAX_EXPLANATION.md) for simple explanations of each calculation and a worked progressive tax example.

Read [A03 Float precision](notes/02-python-numbers/A03-float-precision.md) and [A04 Rounding and tolerance comparison](notes/02-python-numbers/A04-rounding.md) for `0.1 + 0.2`, Decimal string inputs, `quantize`, and `isclose`. A04 also explains why `round(2.675, 2)` returns `2.67`. The runnable example reuses tax Q1; from the project root, run `python notes/02-python-numbers/python_numbers_examples.py`.

Open [JavaScript Delay Exercises](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) for the `console.log` ordering question, its answer, and an explanation of synchronous code, Promise microtasks, and timers. From the project root, run `node notes/05-javascript/javascript_delay_exercises.js`.

**Status:** reference explanations, tax exercise solutions, A03 + A04 notes and examples, and the JavaScript delay exercise are written. Verification details and limits are recorded in [ROADMAP.md](ROADMAP.md). This repository is a reference guide with runnable examples; it does not contain a calculator application or an automated test suite.

## Notes folders

Keep each topic's notes, questions, and runnable examples together. [REVIEW.md](REVIEW.md) links A01–A15 to their files and lists suggested additions.

| Folder | Topics |
| --- | --- |
| [01-calculations](notes/01-calculations/) | A01 Requirements, A02 Threshold and cap, A06 Progressive rates, A07 Levy |
| [02-python-numbers](notes/02-python-numbers/) | A03 Float precision, A04 Rounding |
| [03-http-debugging](notes/03-http-debugging/) | A05 HTTP status, A15 Debugging 403 |
| [04-database](notes/04-database/) | A08 SQL joins, A12 N+1 queries |
| [05-javascript](notes/05-javascript/) | A09 Event loop, A10 async / await |
| [06-frontend-browser](notes/06-frontend-browser/) | A11 Storage, A13 Frontend performance, A14 URL to page |

For new notes, use names such as `A03-float-precision.md`. Each folder's README lists existing material and planned notes; planned filenames are not completed notes.

## Direction

- Write all repository documentation in English.
- State the correct answer first, then explain why it works.
- Use small worked examples to expose reasoning errors.
- Keep the answer index easy to scan.
- Add code files only when they help demonstrate a specific concept.

A correction is ready when its answer, assumptions, and supporting check are clear. No later retry is required.


