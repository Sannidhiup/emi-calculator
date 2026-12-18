# Loan EMI Calculator

A small React component that calculates the monthly EMI and total interest for a loan.

## Features

- Inputs: loan amount, annual interest rate, tenure (years or months)
- Validation with inline error messages (shown after a field is touched)
- Outputs: monthly EMI, total interest, total payment
- Handles a 0% rate, accepts commas in numbers (e.g. `10,00,000`)
- Accessible: labelled inputs, `aria-invalid`, `role="alert"` errors, live results region
- Calculation logic is separate from the UI (`src/emi.js`) and unit tested

## Run it

```bash
npm install
npm run dev      # start the dev server
npm test         # run unit tests
npm run build    # production build into dist/
```

## Use the component

```jsx
import EmiCalculator from "./EmiCalculator.jsx";

<EmiCalculator defaultAmount="500000" defaultRate="9" defaultTenure="5" defaultUnit="years" />
```

All props are optional.

## How the EMI is calculated

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P` = loan amount
- `r` = monthly rate = annual rate ÷ 12 ÷ 100
- `n` = tenure in months

If the rate is 0%, EMI is simply `P ÷ n`.
Total payment = EMI × n, and total interest = total payment − P.

## Validation rules

| Field | Rule |
| --- | --- |
| Amount | Required, 1,000 to 10,00,00,000 |
| Rate | Required, 0% to 40% |
| Tenure | Required; up to 40 years, or whole months up to 480; at least 1 month |

## Project layout

```
src/
  emi.js               EMI maths, validation, formatting (no React)
  emi.test.js          Unit tests (Vitest)
  EmiCalculator.jsx    The component
  EmiCalculator.css    Styles
  main.jsx             Demo entry point
```

## Notes

Results are rounded for display only; the underlying figures are not rounded.
Lenders may round the EMI to the nearest rupee, so a bank's figure can differ slightly.
