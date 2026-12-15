# Roadmap

**Goal:** correct my misunderstandings and keep the answers easy to review today.

1. Identify each mistake or incomplete answer.
2. Write the correct answer and a short reason.
3. Check it with an example or a reliable source.

**Done when:** every identified issue has a clear, checked answer. No next-day exercise is required.

## Current Status

[15 topics summarised](REVIEW.md). Calculation examples, SQL, and JavaScript were checked. Earlier Python explanations were checked against documentation before their snippets were run. The new A03 + A04 examples and snippets have now been executed; see the verification record below.

[Tax exercise solutions](notes/01-calculations/tax_exercises.py) were run with the bundled Python runtime. All 21 checks passed, covering the contributions threshold and cap, income tax bracket boundaries, fractional income, and the levy on the full salary. These use the simplified rules in [TAX_EXERCISES.md](notes/01-calculations/TAX_EXERCISES.md). The shell's default `python` command currently points to a Windows app alias rather than a working interpreter.

Keep future additions short: one concept, one explanation, one useful example.

[JavaScript delay exercise](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) records the `console.log` question, the correct answer, and an explanation of Promise microtasks and timers. Running the example printed `1`, `4`, `3`, `2` in that order. From the project root, its command is now `node notes/05-javascript/javascript_delay_exercises.js`.

## A03 + A04 completion and verification (2026-12-15)

[Float precision](notes/02-python-numbers/A03-float-precision.md) and [rounding and tolerance comparison](notes/02-python-numbers/A04-rounding.md) now have English notes and a shared [runnable example](notes/02-python-numbers/python_numbers_examples.py). They cover Decimal string inputs, `quantize`, HALF_UP/HALF_EVEN, rounding stages, `isclose`, and why `round(2.675, 2)` returns `2.67`.

The tax example reuses Q1's simplified threshold and contribution cap, adding an explicit final HALF_UP rule. It prints taxable contributions of `10000.10`, unrounded tax of `1500.0150`, and final tax of `1500.02`.

Verification used the bundled **Python 3.12.14** runtime: the example ran successfully, all 23 expected result lines matched, and all four Python snippets in the notes produced their documented output. These were one-off checks; no automated test suite was added. The earlier 21 tax checks were not rerun for this addition.

Run from the project root:

```text
python notes/02-python-numbers/python_numbers_examples.py
```

On this machine, the default `python` command points to a Windows app alias. The working PowerShell command used the bundled interpreter:

```powershell
& "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" notes/02-python-numbers/python_numbers_examples.py
```

## Notes organisation and remaining work

Notes and examples are grouped into six topic folders under `notes/`; see the [folder index](README.md#notes-folders). Each folder has a README for existing files and planned notes.

[REVIEW.md](REVIEW.md) records the current coverage for each topic: 6 have detailed explanations and code (A02, A03, A04, A06, A07, A09), 3 have partial coverage (A01, A10, A13), and 6 have only quick summaries (A05, A08, A11, A12, A14, A15).

Suggested writing order: A08 → A05 + A15 → A10 → A01, A11, A12, A13, A14. Use one question, a correct answer, a reason, a small example, and a common mistake per note.
