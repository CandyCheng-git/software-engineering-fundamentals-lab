"""A03 + A04: floats, Decimal, rounding, and tolerance comparison.

From the project root: python notes/02-python-numbers/python_numbers_examples.py
The tax example uses TAX_EXERCISES.md Q1's simplified rules and assumes
non-negative inputs. It adds a final rounding rule: HALF_UP to cents.
"""

from decimal import Decimal, ROUND_HALF_EVEN, ROUND_HALF_UP
from math import isclose


def show_float_precision() -> None:
    """Show binary float addition and exact equality."""
    print('A03 - Float and Decimal')
    print('0.1 + 0.2:', 0.1 + 0.2)
    print('Float == 0.3:', 0.1 + 0.2 == 0.3)


def show_decimal_inputs() -> None:
    """Compare Decimal string inputs with conversions from floats."""
    decimal_sum = Decimal('0.1') + Decimal('0.2')
    print('Decimal sum:', decimal_sum)
    print('Decimal sum == 0.3:', decimal_sum == Decimal('0.3'))

    print('Decimal(0.1):', Decimal(0.1))
    print('Decimal(str(float sum)):', Decimal(str(0.1 + 0.2)))


def show_rounding_modes() -> None:
    """Compare HALF_UP and HALF_EVEN at two decimal places."""
    print('\nA04 - Rounding to cents')
    cent = Decimal('0.01')
    for text in ('2.674', '2.675', '2.685', '-2.685'):
        value       = Decimal(text)
        half_up     = value.quantize(cent, rounding=ROUND_HALF_UP)
        half_even   = value.quantize(cent, rounding=ROUND_HALF_EVEN)
        print(f'{text}: HALF_UP={half_up}, HALF_EVEN={half_even}')


def show_float_rounding() -> None:
    """Explain ties to even and the stored float behind 2.675."""
    print('round(2.5), round(3.5):', round(2.5), round(3.5))
    print('Decimal(2.675), exact float value:', Decimal(2.675))
    print('round(2.675, 2):', round(2.675, 2))


def show_tax_rounding() -> None:
    """Reuse simplified tax Q1, then round the final tax to cents."""
    # Q1: tax only the excess above the threshold, capped at contributions.
    cent    = Decimal('0.01')
    income  = Decimal('240000')
    contribution = Decimal('20000.10')
    excess  = max(Decimal('0'), income + contribution - Decimal('250000'))
    taxable = min(excess, contribution)
    raw_tax = taxable * Decimal('0.15')
    tax     = raw_tax.quantize(cent, rounding=ROUND_HALF_UP)
    print('\nSimplified tax Q1')
    print('Taxable contribution:', taxable)
    print('Raw tax:', raw_tax)
    print('Tax after HALF_UP:', tax)


def show_rounding_stage() -> None:
    """Compare rounding each item with rounding the total."""
    # The rounding stage can change the total, so agree on it explicitly.
    cent    = Decimal('0.01')
    item    = Decimal('0.005')
    each_first = item.quantize(cent, rounding=ROUND_HALF_UP) * 2
    total_first = (item * 2).quantize(cent, rounding=ROUND_HALF_UP)
    print('Round each, then add:', each_first)
    print('Add, then round:', total_first)


def show_tolerance_comparison() -> None:
    """Compare floats using relative and absolute tolerances."""
    print('\nTolerance comparison')
    print('Float sum isclose:', isclose(0.1 + 0.2, 0.3, rel_tol=1e-9, abs_tol=0.0))
    print('Near zero, defaults:', isclose(1e-12, 0.0))
    print('Near zero, abs_tol:', isclose(1e-12, 0.0, rel_tol=0.0, abs_tol=1e-9))


def show_rounded_equality() -> None:
    """Show why equal rounded amounts are not a tolerance check."""
    cent    = Decimal('0.01')
    a, b = Decimal('1.231'), Decimal('1.234')
    rounded_a = a.quantize(cent, rounding=ROUND_HALF_UP)
    rounded_b = b.quantize(cent, rounding=ROUND_HALF_UP)
    print('Same rounded amount:', rounded_a == rounded_b)
    print('Within 0.001 tolerance:', isclose(1.231, 1.234, rel_tol=0.0, abs_tol=0.001))


def main() -> None:
    """Run each independent demonstration in reading order."""
    show_float_precision()
    show_decimal_inputs()
    show_rounding_modes()
    show_float_rounding()
    show_tax_rounding()
    show_rounding_stage()
    show_tolerance_comparison()
    show_rounded_equality()


if __name__ == '__main__':
    main()
