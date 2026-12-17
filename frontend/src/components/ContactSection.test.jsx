import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ContactSection from "./ContactSection.jsx";

const { contactMock } = vi.hoisted(() => ({
  contactMock: vi.fn(),
}));

vi.mock("../api/client.js", () => ({
  api: {
    contact: contactMock,
  },
}));

describe("ContactSection", () => {
  beforeEach(() => {
    contactMock.mockReset();
  });

  it("renders only the Send message action without extra mailto links", () => {
    render(<ContactSection />);

    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("submits the question to the API and clears the form on success", async () => {
    contactMock.mockResolvedValue({
      message: "Your message has been sent to genaitechsolutions5@gmail.com.",
    });
    render(<ContactSection />);

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Riya" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "riya@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Question about RAG PDF." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    await waitFor(() => {
      expect(contactMock).toHaveBeenCalledWith({
        name: "Riya",
        email: "riya@example.com",
        message: "Question about RAG PDF.",
      });
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your message has been sent to genaitechsolutions5@gmail.com.",
    );
    expect(screen.getByLabelText("Name")).toHaveValue("");
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Message")).toHaveValue("");
  });

  it("shows an error status when sending fails without adding extra links", async () => {
    contactMock.mockRejectedValue(
      new Error("Your message was saved, but email notifications are not configured."),
    );
    render(<ContactSection />);

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Riya" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "riya@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Need invoice copy." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your message was saved, but email notifications are not configured.",
    );
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
