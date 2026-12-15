# A03: Why does `0.1 + 0.2` differ from `0.3`?

## Question

Why does `0.1 + 0.2 == 0.3` return `False`? How should decimal money inputs be represented?

## Correct answer

Binary floats approximate many decimal fractions, including `0.1`, `0.2`, and `0.3`. Adding two approximations can produce a different result from the approximation stored for `0.3`. To preserve decimal money inputs, construct `Decimal` values from the **original strings**. [Python floating-point guide](https://docs.python.org/3/tutorial/floatingpoint.html)

## Reason

Just as decimal notation cannot write `1 / 3` in finitely many digits, finite binary notation cannot represent `0.1` exactly. `Decimal('0.1')` represents decimal `0.1` exactly; `Decimal(0.1)` preserves the already approximate float value. [Decimal construction](https://docs.python.org/3/library/decimal.html#decimal.Decimal)

## Small example

```python
from decimal import Decimal

print(0.1 + 0.2)                         # 0.30000000000000004
print(0.1 + 0.2 == 0.3)                  # False
print(Decimal('0.1') + Decimal('0.2'))    # 0.3
print(Decimal('0.1') + Decimal('0.2') == Decimal('0.3'))  # True
print(Decimal(0.1) == Decimal('0.1'))     # False
```

Connect this to [tax exercise Q1](../01-calculations/TAX_EXERCISES.md): use income `Decimal('240000')`, contributions `Decimal('20000.10')`, and rate `Decimal('0.15')`. The excess is `10000.10`, giving unrounded tax of `1500.0150`. [A04](A04-rounding.md) explains how to turn that into a two-decimal amount using an agreed rule.

## Common mistakes

- `Decimal(0.1)` cannot recover the intended decimal input. Start from the original string.
- `Decimal(str(0.1 + 0.2))` is still `Decimal('0.30000000000000004')`. Converting after a float calculation does not repair it.
- Keep amounts and fractional rates as Decimal throughout the calculation; avoid mixing them with floats in arithmetic.
- Decimal does not mean unlimited precision. Division by 3 still repeats, and arithmetic uses the context precision: **28 significant digits** by default, not 28 decimal places. [Decimal precision](https://docs.python.org/3/library/decimal.html)

Run [python_numbers_examples.py](python_numbers_examples.py) for the demonstrations. Next: [A04 rounding and tolerance comparison](A04-rounding.md).
