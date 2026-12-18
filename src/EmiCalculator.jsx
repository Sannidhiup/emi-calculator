import { useMemo, useState } from "react";
import {
  calculateEmi,
  formatCurrency,
  parseNumber,
  tenureToMonths,
  validate,
} from "./emi.js";
import "./EmiCalculator.css";

/**
 * Self-contained loan EMI calculator.
 * Usage: <EmiCalculator />
 *
 * Optional props set the starting values.
 */
export default function EmiCalculator({
  defaultAmount = "1000000",
  defaultRate = "8.5",
  defaultTenure = "20",
  defaultUnit = "years",
}) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(defaultRate);
  const [tenure, setTenure] = useState(defaultTenure);
  const [unit, setUnit] = useState(defaultUnit);
  const [touched, setTouched] = useState({});

  const errors = useMemo(
    () => validate({ amount, rate, tenure, unit }),
    [amount, rate, tenure, unit]
  );
  const isValid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!isValid) return null;
    return calculateEmi({
      amount: parseNumber(amount),
      annualRate: parseNumber(rate),
      months: tenureToMonths(parseNumber(tenure), unit),
    });
  }, [isValid, amount, rate, tenure, unit]);

  const touch = (field) => setTouched((t) => ({ ...t, [field]: true }));
  const showError = (field) => touched[field] && errors[field];

  const reset = () => {
    setAmount(defaultAmount);
    setRate(defaultRate);
    setTenure(defaultTenure);
    setUnit(defaultUnit);
    setTouched({});
  };

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI Calculator</h1>

      <form className="emi__form" onSubmit={(e) => e.preventDefault()} noValidate>
        <Field
          id="emi-amount"
          label="Loan amount (₹)"
          value={amount}
          onChange={setAmount}
          onBlur={() => touch("amount")}
          error={showError("amount")}
          inputMode="decimal"
        />

        <Field
          id="emi-rate"
          label="Interest rate (% per year)"
          value={rate}
          onChange={setRate}
          onBlur={() => touch("rate")}
          error={showError("rate")}
          inputMode="decimal"
        />

        <div className="field">
          <label htmlFor="emi-tenure">Tenure</label>
          <div className="field__row">
            <input
              id="emi-tenure"
              type="text"
              inputMode="decimal"
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              onBlur={() => touch("tenure")}
              aria-invalid={Boolean(showError("tenure"))}
              aria-describedby={showError("tenure") ? "emi-tenure-error" : undefined}
            />
            <select
              aria-label="Tenure unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
          {showError("tenure") && (
            <p id="emi-tenure-error" className="field__error" role="alert">
              {errors.tenure}
            </p>
          )}
        </div>

        <button type="button" className="emi__reset" onClick={reset}>
          Reset
        </button>
      </form>

      <div className="emi__results" aria-live="polite">
        {result ? (
          <>
            <Result label="Monthly EMI" value={formatCurrency(result.emi)} highlight />
            <Result label="Total interest" value={formatCurrency(result.totalInterest)} />
            <Result label="Total payment" value={formatCurrency(result.totalPayment)} />
          </>
        ) : (
          <p className="emi__placeholder">Fix the highlighted fields to see your EMI.</p>
        )}
      </div>
    </section>
  );
}

function Field({ id, label, value, onChange, onBlur, error, inputMode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Result({ label, value, highlight }) {
  return (
    <div className={`result${highlight ? " result--highlight" : ""}`}>
      <span className="result__label">{label}</span>
      <span className="result__value">{value}</span>
    </div>
  );
}
