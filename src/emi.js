/**
 * Pure EMI logic, kept free of React so it is easy to test.
 *
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   P = principal, r = monthly rate (annual % / 12 / 100), n = months
 * With a 0% rate the formula divides by zero, so EMI = P / n.
 */

export const LIMITS = {
  amount: { min: 1000, max: 100_000_000 },
  rate: { min: 0, max: 40 },
  tenureYears: { min: 1 / 12, max: 40 },
  tenureMonths: { min: 1, max: 480 },
};

export function calculateEmi({ amount, annualRate, months }) {
  const n = months;
  const r = annualRate / 12 / 100;

  const emi =
    r === 0 ? amount / n : (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  const totalPayment = emi * n;
  const totalInterest = totalPayment - amount;

  return { emi, totalPayment, totalInterest };
}

/** Convert the tenure input into months, given the selected unit. */
export function tenureToMonths(value, unit) {
  return unit === "years" ? Math.round(value * 12) : value;
}

/**
 * Validate the raw string values from the form.
 * Returns an object of error messages keyed by field (empty object = valid).
 */
export function validate({ amount, rate, tenure, unit }) {
  const errors = {};

  const a = parseNumber(amount);
  if (a === null) errors.amount = "Enter a loan amount.";
  else if (a < LIMITS.amount.min) errors.amount = `Amount must be at least ${LIMITS.amount.min.toLocaleString("en-IN")}.`;
  else if (a > LIMITS.amount.max) errors.amount = `Amount can be at most ${LIMITS.amount.max.toLocaleString("en-IN")}.`;

  const r = parseNumber(rate);
  if (r === null) errors.rate = "Enter an interest rate.";
  else if (r < LIMITS.rate.min) errors.rate = "Rate cannot be negative.";
  else if (r > LIMITS.rate.max) errors.rate = `Rate can be at most ${LIMITS.rate.max}%.`;

  const t = parseNumber(tenure);
  if (t === null) errors.tenure = "Enter a tenure.";
  else if (t <= 0) errors.tenure = "Tenure must be greater than zero.";
  else if (unit === "months") {
    if (!Number.isInteger(t)) errors.tenure = "Months must be a whole number.";
    else if (t > LIMITS.tenureMonths.max) errors.tenure = `Tenure can be at most ${LIMITS.tenureMonths.max} months.`;
  } else {
    if (t > LIMITS.tenureYears.max) errors.tenure = `Tenure can be at most ${LIMITS.tenureYears.max} years.`;
    else if (tenureToMonths(t, "years") < 1) errors.tenure = "Tenure must be at least 1 month.";
  }

  return errors;
}

/** Parse a string to a finite number, or null if blank / not numeric. */
export function parseNumber(value) {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).replace(/,/g, "").trim();
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}
