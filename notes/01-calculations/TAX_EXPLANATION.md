# Tax code explained simply

This guide explains `tax_exercises.py` using the simplified rules in [Tax Interview Questions](TAX_EXERCISES.md). Assume all input amounts are non-negative.

## Question 1: Additional tax on contributions

```python
excess = max(0.0, income + contribution - 250_000)
taxable_contribution = min(excess, contribution)
return taxable_contribution * 0.15
```

1. Add income and contributions, then subtract $250,000. `max(0.0, ...)` ensures the excess is at least zero.
2. `min(...)` ensures the taxable amount does not exceed the contribution amount.
3. Multiply the taxable amount by 15%.

Example: income of $240,000 plus contributions of $20,000 gives an excess of $10,000. The tax is `$10,000 × 15% = $1,500`.

If income is $300,000 and contributions are $20,000, the excess is $70,000. However, only $20,000 can be taxed, so the tax is $3,000.

## Question 2: Progressive income tax

**Split the salary into parts. Each part has its own tax rate.**

For a $60,000 salary:

| Part of salary | Calculation | Tax |
| --- | --- | ---: |
| First $18,200 | $18,200 × 0% | $0 |
| Next $26,800, up to $45,000 | $26,800 × 15% | $4,020 |
| Remaining $15,000, up to $60,000 | $15,000 × 30% | $4,500 |
| **Total** | | **$8,520** |

The matching code is:

```python
if salary <= 135_000:
    return 4_020 + (salary - 45_000) * 0.30
```

Earlier conditions have already handled salaries up to $45,000. This part therefore only handles salaries above $45,000 and up to $135,000.

- `4_020`: the tax already calculated on the first $45,000.
- `salary - 45_000`: only the amount above $45,000.
- `* 0.30`: apply 30% to that amount.

For $60,000: `4,020 + (60,000 - 45,000) × 30% = 8,520`.

### Where do the three fixed amounts come from?

They are the accumulated tax from the lower brackets:

```text
4,020  = (45,000 - 18,200) × 15%
31,020 = 4,020 + (135,000 - 45,000) × 30%
51,370 = 31,020 + (190,000 - 135,000) × 37%
```

Each taxable bracket uses this formula:

```text
Total income tax = tax from lower brackets + income in the current bracket × its rate
```

The code checks the conditions from top to bottom. When it reaches a `return`, the function ends immediately, so only one formula is used per call. Salaries up to $18,200 return zero.

For a salary of $45,001, the tax is `$4,020 + $1 × 30% = $4,020.30`. Only the extra dollar enters the next bracket.

## Question 3: Add the Medicare levy

```python
return income_tax(salary) + salary * 0.02
```

Reuse question 2, then add **2% of the full salary**.

For a $60,000 salary: `$8,520 + $60,000 × 2% = $9,720`.

## Run the examples

From the project root:

```text
python notes/01-calculations/tax_exercises.py
```

The three examples print $1,500.00, $8,520.00, and $9,720.00. The examples under `if __name__ == "__main__":` run when the file is executed directly.
