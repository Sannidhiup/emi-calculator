// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EmiCalculator from "./EmiCalculator.jsx";

afterEach(cleanup);

const amountInput = () => screen.getByLabelText(/loan amount/i);
const rateInput = () => screen.getByLabelText(/interest rate/i);
const tenureInput = () => screen.getByLabelText("Tenure");
const unitSelect = () => screen.getByLabelText("Tenure unit");
const results = () => document.querySelector(".emi__results");

describe("EmiCalculator (rendered)", () => {
  it("shows the EMI and total interest for the default values", () => {
    render(<EmiCalculator />);
    const text = results().textContent;
    expect(text).toContain("Monthly EMI");
    expect(text).toContain("8,678.23");
    expect(text).toContain("Total interest");
    expect(text).toContain("Total payment");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("updates results live when the amount changes", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);
    await user.clear(amountInput());
    await user.type(amountInput(), "500000");
    // half the principal => half the EMI
    expect(results().textContent).toContain("4,339.12");
  });

  it("does not show errors before a field is touched", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);
    await user.clear(amountInput());
    expect(screen.queryByRole("alert")).toBeNull();
    expect(results().textContent).toContain("Fix the highlighted fields");
  });

  it("shows an inline error after blur and hides results", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);
    await user.clear(amountInput());
    await user.tab();
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toMatch(/enter a loan amount/i);
    expect(amountInput().getAttribute("aria-invalid")).toBe("true");
    expect(results().textContent).not.toContain("Monthly EMI");
  });

  it("validates rate and tenure ranges", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);

    await user.clear(rateInput());
    await user.type(rateInput(), "55");
    await user.tab();
    expect(screen.getByRole("alert").textContent).toMatch(/at most 40%/i);

    await user.clear(rateInput());
    await user.type(rateInput(), "9");
    await user.clear(tenureInput());
    await user.type(tenureInput(), "50");
    await user.tab();
    expect(screen.getByRole("alert").textContent).toMatch(/at most 40 years/i);
  });

  it("switches tenure unit to months and rejects fractions", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);
    await user.selectOptions(unitSelect(), "months");
    await user.clear(tenureInput());
    await user.type(tenureInput(), "6.5");
    await user.tab();
    expect(screen.getByRole("alert").textContent).toMatch(/whole number/i);

    await user.clear(tenureInput());
    await user.type(tenureInput(), "12");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(results().textContent).toContain("Monthly EMI");
  });

  it("handles a 0% rate", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator defaultAmount="120000" defaultTenure="1" />);
    await user.clear(rateInput());
    await user.type(rateInput(), "0");
    const text = results().textContent;
    expect(text).toContain("10,000.00");
    expect(text).toMatch(/Total interest₹0\.00/);
  });

  it("Reset restores the defaults and clears errors", async () => {
    const user = userEvent.setup();
    render(<EmiCalculator />);
    await user.clear(amountInput());
    await user.tab();
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /reset/i }));
    expect(amountInput().value).toBe("1000000");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(results().textContent).toContain("8,678.23");
  });
});
