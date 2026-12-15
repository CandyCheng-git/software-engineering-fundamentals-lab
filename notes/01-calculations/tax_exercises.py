"""Solutions to TAX_EXERCISES.md using its simplified interview rules.

Amounts are assumed to be non-negative. These are exercise calculations,
not a calculator for current Australian tax rules.
From the project root: python notes/01-calculations/tax_exercises.py
"""


# Question 1: Additional tax on super contributions
def calculate_tax(income: float, contribution: float) -> float:
    """Tax the excess above $250,000, capped at the contribution amount."""
    excess = max(0.0, income + contribution - 250_000)
    taxable_contribution = min(excess, contribution)
    return taxable_contribution * 0.15


# Question 2: Progressive income tax
def income_tax(salary: float) -> float:
    """Apply each exercise rate only to income within that bracket."""
    if salary <= 18_200:
        return 0.0
    if salary <= 45_000:
        return (salary - 18_200) * 0.15
    if salary <= 135_000:
        return 4_020 + (salary - 45_000) * 0.30
    if salary <= 190_000:
        return 31_020 + (salary - 135_000) * 0.37
    return 51_370 + (salary - 190_000) * 0.45


# Question 3: Income tax plus Medicare levy
def total_tax(salary: float) -> float:
    """Reuse income_tax and add 2% of the full salary."""
    return income_tax(salary) + salary * 0.02


# Run the examples when executed directly.
if __name__ == "__main__":
    # Only the $10,000 excess is taxed, giving $1,500.
    print(f"Q1 - Additional contributions tax: ${calculate_tax(240_000, 20_000):,.2f}")
    # $4,020 + ($60,000 - $45,000) * 30% = $8,520.
    print(f"Q2 - Income tax on $60,000: ${income_tax(60_000):,.2f}")
    # $8,520 + $60,000 * 2% = $9,720.
    print(f"Q3 - Total tax on $60,000: ${total_tax(60_000):,.2f}")
