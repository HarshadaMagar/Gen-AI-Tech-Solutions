import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import AuthModal from "./AuthModal.jsx";

function AuthHarness({ onSubmit = vi.fn() }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)} type="button">Open account</button>
      {isOpen && (
        <AuthModal
          onClose={() => setIsOpen(false)}
          onSubmit={onSubmit}
        />
      )}
    </>
  );
}

describe("AuthModal", () => {
  it("validates sign-up confirmation, mobile, and terms before submitting", async () => {
    const onSubmit = vi.fn();
    render(<AuthModal onClose={vi.fn()} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole("tab", { name: "Sign Up" }));
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Asha Learner" },
    });
    fireEvent.change(screen.getByLabelText("Mobile number"), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "asha@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password", { selector: "input" }), {
      target: { value: "secure-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "different-password" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form"));

    expect(await screen.findByRole("alert")).toHaveTextContent("Passwords do not match.");
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "secure-password" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Accept the terms and privacy notice to create an account.",
    );
    fireEvent.click(screen.getByLabelText(/agree to the terms/i));
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form"));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({
      mode: "signup",
      name: "Asha Learner",
      email: "asha@example.com",
      phoneNumber: "9876543210",
      password: "secure-password",
      rememberMe: false,
    }));
  });

  it("toggles password visibility and exposes unintegrated providers as unavailable", () => {
    render(<AuthModal onClose={vi.fn()} onSubmit={vi.fn()} />);
    const password = screen.getByLabelText("Password", { selector: "input" });
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: /google.*coming soon/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /forgot password.*coming soon/i })).toBeDisabled();
  });

  it("closes on Escape and returns keyboard focus to the opener", () => {
    render(<AuthHarness />);
    const trigger = screen.getByRole("button", { name: "Open account" });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Email address")).toHaveFocus();

    fireEvent.keyDown(dialog, { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
