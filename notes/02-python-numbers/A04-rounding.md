# A04: Rounding versus tolerance comparison

## Question

Is rounding money to two decimal places the same as checking whether two floats are close enough?

## Correct answer

| Purpose | Tool | Result |
| --- | --- | --- |
| Produce a two-decimal amount under an agreed rule | `Decimal.quantize(Decimal('0.01'), rounding=...)` | A new Decimal amount |
| Check whether approximate values are close enough | `math.isclose(a, b, ...)` | `True` or `False` |

`quantize` produces an amount; `isclose` makes a comparison without producing a rounded amount. [quantize documentation](https://docs.python.org/3/library/decimal.html#decimal.Decimal.quantize), [isclose documentation](https://docs.python.org/3/library/math.html#math.isclose)

## Reason

A rounding rule must say what happens at an exact midpoint. `ROUND_HALF_UP` chooses the nearest value, with ties **away from zero**. `ROUND_HALF_EVEN` chooses the value whose last retained digit is even. For built-in numeric types, Python's `round()` uses ties to even: `round(2.5)` is `2`, while `round(3.5)` is `4`. [Rounding modes](https://docs.python.org/3/library/decimal.html#rounding-modes), [round documentation](https://docs.python.org/3/library/functions.html#round)

| Original Decimal | HALF_UP, two places | HALF_EVEN, two places |
| --- | --- | --- |
| `2.674` | `2.67` | `2.67` |
| `2.675` | `2.68` | `2.68` |
| `2.685` | `2.69` | `2.68` |
| `-2.685` | `-2.69` | `-2.68` |

## Small examples

Reuse the threshold and contribution cap from [tax exercise Q1](../01-calculations/TAX_EXERCISES.md). Keep its simplified rules and add this demonstration assumption: **round only the final tax to cents using HALF_UP**.

```python
from decimal import Decimal, ROUND_HALF_UP

income = Decimal('240000')
contribution = Decimal('20000.10')
excess = max(Decimal('0'), income + contribution - Decimal('250000'))
taxable = min(excess, contribution)       # 10000.10
raw_tax = taxable * Decimal('0.15')       # 1500.0150
tax = raw_tax.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
print(tax)                              # 1500.02
print(raw_tax)                          # 1500.0150, unchanged
```

Tolerance comparison answers a different question:

```python
from math import isclose

print(isclose(0.1 + 0.2, 0.3, rel_tol=1e-9, abs_tol=0.0))  # True
print(isclose(1e-12, 0.0))                                # False
print(isclose(1e-12, 0.0, rel_tol=0.0, abs_tol=1e-9))      # True
```

For finite values, the condition is `abs(a - b) <= max(rel_tol * max(abs(a), abs(b)), abs_tol)`. Relative tolerance scales with the values; absolute tolerance is a fixed allowed difference. Near zero, choose a positive `abs_tol` appropriate to the comparison. [isclose definition](https://docs.python.org/3/library/math.html#math.isclose)

### Why does `round(2.675, 2)` return `2.67`?

**You enter `2.675`, but the float stores a value slightly below it.** Finite binary storage cannot represent this decimal exactly:

```text
Intended value: 2.6750000000000000
Stored value:   2.6749999999999998...
```

Rounding to two decimal places chooses the nearer of **`2.67` and `2.68`**:

```text
2.67 ---------- 2.675 ---------- 2.68
                  ^
               midpoint
```

The stored value is slightly below the midpoint, so it is closer to `2.67`. This is not an exact tie, so the ties-to-even rule does not decide this case.

Python normally displays the shorter `2.675`, hiding the extra digits. Use `Decimal(2.675)` to inspect the exact stored float value:

```python
from decimal import Decimal, ROUND_HALF_UP

print(Decimal(2.675))
# 2.67499999999999982236431605997495353221893310546875
print(round(2.675, 2))                    # 2.67
print(Decimal('2.675').quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))
# 2.68
```

The last line starts from the exact decimal **string**, then applies HALF_UP to obtain `2.68`. [round's float example](https://docs.python.org/3/library/functions.html#round), [Decimal construction](https://docs.python.org/3/library/decimal.html#decimal.Decimal)

## Common mistakes

- Assuming a short float display shows its exact stored value; the `2.675` example above explains the difference.
- Treating `f'{raw_tax:.2f}'` as a calculation rule. It produces a display string, leaves the original value unchanged, and does not explicitly select this example's HALF_UP rule.
- Ignoring when rounding happens. Two `0.005` items give `0.02` when each is rounded HALF_UP before adding, but `0.01` when added before rounding. Agree on the stage as well as the mode.
- Using equal rounded values as a tolerance check. `1.231` and `1.234` both round to `1.23`, but their difference `0.003` exceeds a tolerance of `0.001`.
- Using a loose tolerance to hide a one-cent difference. Decimal money amounts processed under the same agreed rules can be compared exactly with `==`.

Run [python_numbers_examples.py](python_numbers_examples.py) for the demonstrations. Previous: [A03 float precision](A03-float-precision.md).
