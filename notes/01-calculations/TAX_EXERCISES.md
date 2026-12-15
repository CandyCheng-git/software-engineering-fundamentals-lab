# Tax Exercises

Use these simplified interview rules, not current Australian tax rules. Assume all inputs are non-negative. Solutions are in [tax_exercises.py](tax_exercises.py).

## 1. Additional tax on super contributions

```python
def calculate_tax(income: float, contribution: float) -> float:
```

Given income excluding super contributions and a supplied contribution amount:

- Return `0` if income plus contributions does not exceed **$250,000**.
- Otherwise, tax the excess at **15%**, limiting the taxable amount to the contribution amount.

The calculation is:

```python
excess = max(0.0, income + contribution - 250_000)
taxable_contribution = min(excess, contribution)
return taxable_contribution * 0.15
```

`max` prevents a negative excess; `min` caps the taxable amount at the contributions.

| Income | Contributions | Excess | Taxable contributions | Tax |
| ---: | ---: | ---: | ---: | ---: |
| $230,000 | $20,000 | $0 | $0 | $0 |
| $240,000 | $20,000 | $10,000 | $10,000 | $1,500 |
| $300,000 | $20,000 | $70,000 | $20,000 | $3,000 |

## 2. Progressive income tax

```python
def income_tax(salary: float) -> float:
```

Return the total income tax. Each rate applies only to the income within its bracket, including fractional dollars above a boundary.

| Salary | Calculation |
| --- | --- |
| Up to $18,200 | $0 |
| Over $18,200 to $45,000 | 15% of the amount over $18,200 |
| Over $45,000 to $135,000 | $4,020 + 30% of the amount over $45,000 |
| Over $135,000 to $190,000 | $31,020 + 37% of the amount over $135,000 |
| Over $190,000 | $51,370 + 45% of the amount over $190,000 |

For a **$60,000** salary:

| Part of salary | Calculation | Tax |
| --- | --- | ---: |
| First $18,200 | $18,200 × 0% | $0 |
| Next $26,800 | $26,800 × 15% | $4,020 |
| Remaining $15,000 | $15,000 × 30% | $4,500 |
| **Total** | | **$8,520** |

The fixed amounts in the formulas are accumulated tax from lower brackets:

```text
4,020  = (45,000 - 18,200) × 15%
31,020 = 4,020 + (135,000 - 45,000) × 30%
51,370 = 31,020 + (190,000 - 135,000) × 37%
```

The code checks brackets in ascending order and returns at the first match. For $45,001, tax is `$4,020 + $1 × 30% = $4,020.30`; only the extra dollar enters the next bracket.

## 3. Add the Medicare levy

```python
def total_tax(salary: float) -> float:
```

Reuse `income_tax(salary)` and add **2% of the full salary**:

```python
return income_tax(salary) + salary * 0.02
```

For $60,000: `$8,520 + $60,000 × 2% = $9,720`.

## Run

```text
python notes/01-calculations/tax_exercises.py
```

The script prints $1,500.00, $8,520.00, and $9,720.00 for its three examples. It uses floats; see [Decimal inputs](../02-python-numbers/A03-float-precision.md) and [rounding rules](../02-python-numbers/A04-rounding.md) for decimal amounts and final rounding.
