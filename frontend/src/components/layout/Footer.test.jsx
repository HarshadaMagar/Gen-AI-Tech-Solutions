import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Footer from "./Footer.jsx";

describe("Footer", () => {
  it("provides brand information and useful section links", () => {
    render(<Footer />);

    expect(
      screen.getByRole("link", { name: "Gen AI Tech Solutions home" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse PDF notes" })).toHaveAttribute(
      "href",
      "#study-materials",
    );
    expect(screen.getByRole("link", { name: "genaitechsolutions5@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:genaitechsolutions5@gmail.com",
    );
    expect(screen.getByRole("link", { name: "+91 9657303763" })).toHaveAttribute(
      "href",
      "tel:+919657303763",
    );
    expect(screen.getByRole("link", { name: "Instagram" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/genaitechacademy?utm_source=ig_web_button_share_sheet&avpt=ZDNlZDc0MzIxNw==",
    );
    expect(screen.getByRole("link", { name: "Instagram" })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("img", { name: "Twitter" })).toBeInTheDocument();
  });
});
