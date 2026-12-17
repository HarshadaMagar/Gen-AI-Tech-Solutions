import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Hero from "./Hero.jsx";

describe("Hero", () => {
  it("shows the core message, PDF benefits, and catalog CTA", () => {
    render(<Hero />);

    expect(
      screen.getByRole("heading", { name: "Learn. Build. Get Hired." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "AI, Data & GenAI Engineering" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Structured PDF Notes")).toBeInTheDocument();
    expect(screen.getByText("Practical Examples")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Enroll Now - Live Classes" })).toHaveAttribute(
      "href",
      "#courses",
    );
  });
});
