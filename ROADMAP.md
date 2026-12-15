# Roadmap

**Goal:** correct my misunderstandings and keep the answers easy to review today.

1. Identify each mistake or incomplete answer.
2. Write the correct answer and a short reason.
3. Check it with an example or a reliable source.

**Done when:** every identified issue has a clear, checked answer. No next-day exercise is required.

## Current Status

[15 topics summarised](REVIEW.md). Calculation examples, SQL, and JavaScript were checked. Python explanations were checked against documentation; Python snippets were not run.

[Tax exercise solutions](tax_exercises.py) were run with the bundled Python runtime. All 21 checks passed, covering the contributions threshold and cap, income tax bracket boundaries, fractional income, and the levy on the full salary. These use the simplified rules in [TAX_EXERCISES.md](TAX_EXERCISES.md). The shell's default `python` command currently points to a Windows app alias rather than a working interpreter.

Keep future additions short: one concept, one explanation, one useful example.

[JavaScript delay exercise](JAVASCRIPT_DELAY_EXERCISES.md) records the `console.log` question, the correct answer, and an explanation of Promise microtasks and timers. Running `node javascript_delay_exercises.js` printed `1`, `4`, `3`, `2` in that order.
