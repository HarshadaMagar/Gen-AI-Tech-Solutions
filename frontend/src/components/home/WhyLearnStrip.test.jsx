import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WhyLearnStrip from "./WhyLearnStrip.jsx";

describe("WhyLearnStrip", () => {
  it("renders all six learner benefits", () => {
    render(<WhyLearnStrip />);

    for (const benefit of [
      "Industry-focused Content",
      "Practical Examples & Code",
      "Project-based Learning",
      "Interview Ready",
      "Instant PDF Access",
      "Trusted by Learners",
    ]) {
      expect(screen.getByText(benefit)).toBeInTheDocument();
    }
  });
});
