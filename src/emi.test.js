import { describe, it, expect } from "vitest";
import { calculateEmi, tenureToMonths, validate, parseNumber } from "./emi.js";

describe("calculateEmi", () => {
  it("matches a known value (10,00,000 at 8.5% for 20 years)", () => {
    const { emi, totalInterest } = calculateEmi({ amount: 1_000_000, annualRate: 8.5, months: 240 });
    expect(emi).toBeCloseTo(8678.23, 2);
    expect(totalInterest).toBeCloseTo(emi * 240 - 1_000_000, 6);
  });

  it("handles a 0% rate without dividing by zero", () => {
    const { emi, totalInterest } = calculateEmi({ amount: 120_000, annualRate: 0, months: 12 });
    expect(emi).toBe(10_000);
    expect(totalInterest).toBeCloseTo(0, 8);
  });

  it("total interest is positive for a positive rate", () => {
    const { totalInterest } = calculateEmi({ amount: 500_000, annualRate: 10, months: 60 });
    expect(totalInterest).toBeGreaterThan(0);
  });
});

describe("tenureToMonths", () => {
  it("converts years to months", () => expect(tenureToMonths(5, "years")).toBe(60));
  it("passes months through", () => expect(tenureToMonths(18, "months")).toBe(18));
});

describe("parseNumber", () => {
  it("strips commas", () => expect(parseNumber("10,00,000")).toBe(1_000_000));
  it("returns null for blank or junk", () => {
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("abc")).toBeNull();
  });
});

describe("validate", () => {
  const ok = { amount: "500000", rate: "9", tenure: "5", unit: "years" };

  it("accepts valid input", () => expect(validate(ok)).toEqual({}));

  it("flags empty fields", () => {
    const e = validate({ amount: "", rate: "", tenure: "", unit: "years" });
    expect(Object.keys(e).sort()).toEqual(["amount", "rate", "tenure"]);
  });

  it("flags out-of-range values", () => {
    expect(validate({ ...ok, amount: "10" }).amount).toBeDefined();
    expect(validate({ ...ok, rate: "-1" }).rate).toBeDefined();
    expect(validate({ ...ok, rate: "55" }).rate).toBeDefined();
    expect(validate({ ...ok, tenure: "0" }).tenure).toBeDefined();
    expect(validate({ ...ok, tenure: "41" }).tenure).toBeDefined();
  });

  it("requires whole months when unit is months", () => {
    expect(validate({ ...ok, tenure: "6.5", unit: "months" }).tenure).toBeDefined();
    expect(validate({ ...ok, tenure: "6", unit: "months" })).toEqual({});
  });

  it("allows a 0% rate", () => expect(validate({ ...ok, rate: "0" })).toEqual({}));
});
