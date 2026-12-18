import React from "react";
import { createRoot } from "react-dom/client";
import EmiCalculator from "./EmiCalculator.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <div style={{ padding: "32px 16px", background: "#f3f5f8", minHeight: "100vh", boxSizing: "border-box" }}>
      <EmiCalculator />
    </div>
  </React.StrictMode>
);
