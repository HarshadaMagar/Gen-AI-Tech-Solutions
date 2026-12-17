import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Navbar from "./Navbar.jsx";

describe("Navbar", () => {
  it("opens the Study Materials dropdown with its catalog link", () => {
    render(<Navbar />);

    fireEvent.click(screen.getByRole("button", { name: "Study Materials" }));

    expect(screen.getByRole("menuitem", { name: "PDF Books" })).toHaveAttribute(
      "href",
      "#study-materials",
    );
    expect(
      screen.getByRole("button", { name: "Study Materials" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("opens and closes the mobile navigation", () => {
    render(<Navbar />);

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("supports keyboard activation of the Study Materials dropdown", async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    const trigger = screen.getByRole("button", { name: "Study Materials" });
    trigger.focus();
    await user.keyboard("{Enter}");

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "PDF Books" })).toBeVisible();
  });

  it("shows a search field and reports the query", () => {
    const onSearchChange = vi.fn();
    render(<Navbar onSearchChange={onSearchChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.change(screen.getByRole("searchbox", { name: "Search study materials" }), {
      target: { value: "python" },
    });

    expect(onSearchChange).toHaveBeenLastCalledWith("python");
  });

  it("includes a Courses navigation link pointing to the courses section", () => {
    render(<Navbar />);

    expect(screen.getByRole("link", { name: "Courses" })).toHaveAttribute(
      "href",
      "#courses",
    );
  });
});
