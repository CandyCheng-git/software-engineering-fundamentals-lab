# Requirements and RADIO

Before coding, agree on what the solution must do.

RADIO is a frontend system design framework. For a small function, start with Requirements and use the other steps when useful.

| Step | Ask |
| --- | --- |
| **R — Requirements** | Who needs this, what should it do, and what is out of scope? |
| **A — Architecture** | Which components are needed, and how do they connect? |
| **D — Data model** | What data, types, and relationships are needed? |
| **I — Interface** | What does each function or API accept and return? |
| **O — Optimizations** | What performance or other concerns need a deeper look? |

Source: [GreatFrontEnd RADIO framework](https://www.greatfrontend.com/front-end-system-design-playbook/framework).

## Business Requirements Template

```text
Goal / user:
Inputs:
Expected output:
Business rules:
Boundaries and invalid inputs:
Constraints, such as precision or response time:
Examples with expected results:
Out of scope:
```

## Example: Capped Service Fee

- **Goal:** help a customer estimate an extra service fee.
- **Input / output:** a finite, non-negative transaction amount → fee amount.
- **Rule:** charge 10% on the amount above 10,000; cap the chargeable amount at 2,000.
- **Precision:** decimal money; round the final fee to cents using ROUND_HALF_UP.
- **Errors:** reject negative or non-finite amounts.
- **Acceptance examples:** 10,000 → 0; 11,000 → 100; 15,000 → 200.
- **Out of scope:** payments, accounts, and tax calculations.

Clarify: **Does the cap limit the chargeable amount or the final fee?** They produce different answers.
