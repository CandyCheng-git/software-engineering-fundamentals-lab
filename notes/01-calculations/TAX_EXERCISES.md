# Tax Interview Questions

Use the simplified interview rules below.

## 1. Additional Tax on Super Contributions

```python
def calculate_tax(income: float, contribution: float) -> float:
```

Given income excluding super contributions and a supplied contribution amount, return the additional tax:

- Return `0` if income plus contributions does not exceed **$250,000**.
- Otherwise, tax the excess at **15%**, limiting the taxable amount to the contribution amount.

## 2. Progressive Income Tax

```python
def income_tax(salary: float) -> float:
```

Return the total income tax using the brackets below. Each rate applies only to the income within its bracket.

| **Taxable Income** | **Tax Rate** | **Tax Payable on This Income** |
| --- | --- | --- |
| **$0 – $18,200** | **0%** | **Nil** |
| **$18,201 – $45,000** | **15%** | 15c for each $1 over $18,200 |
| **$45,001 – $135,000** | **30%** | $4,020 plus 30c for each $1 over $45,000 |
| **$135,001 – $190,000** | **37%** | $31,020 plus 37c for each $1 over $135,000 |
| **$190,001 and over** | **45%** | $51,370 plus 45c for each $1 over $190,000 |

## 3. Medicare Levy

```python
def total_tax(salary: float) -> float:
```

Reuse `income_tax(salary)`, add a levy of **2% of the full salary**, and return the combined tax payable.
