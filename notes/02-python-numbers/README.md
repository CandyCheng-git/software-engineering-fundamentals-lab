# Python Numbers

Topics in [REVIEW.md](../../REVIEW.md): A03 Float precision, A04 Rounding.

## Existing files

- [A03 Float precision](A03-float-precision.md): `0.1 + 0.2`, Decimal string inputs, and the pitfalls of converting from floats.
- [A04 Rounding and tolerance comparison](A04-rounding.md): `quantize`, HALF_UP versus HALF_EVEN, rounding stages, `isclose`, and why `round(2.675, 2)` returns `2.67`.
- [python_numbers_examples.py](python_numbers_examples.py): runnable demonstrations for both topics, reusing the simplified threshold and contribution cap from tax Q1.

The example is split into eight independent `show_*()` functions, one per concept. `main()` calls them in reading order; each function can also be called on its own.

## Run the examples

From the project root, using Python 3 and its standard library:

```text
python notes/02-python-numbers/python_numbers_examples.py
```

Key outputs: float addition gives `0.30000000000000004`, Decimal addition gives `0.3`, and the demonstration tax changes from `1500.0150` to `1500.02` under the agreed final HALF_UP rule. Tolerance comparisons return booleans.

If `python` points to a Windows app alias, use the full path to a working Python 3 interpreter. See [ROADMAP.md](../../ROADMAP.md) for verification details.
