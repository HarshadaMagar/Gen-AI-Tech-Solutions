import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import CartDialog from "./CartDialog.jsx";

const cart = {
  items: [{
    material: { id: "python-programming", title: "Python Programming" },
    quantity: 2,
    lineTotal: 398,
  }],
  total: 398,
};

function CartHarness() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)} type="button">Open cart</button>
      <CartDialog
        cart={{ items: [], total: 0 }}
        isOpen={isOpen}
        onCheckout={vi.fn()}
        onClose={() => setIsOpen(false)}
        onQuantityChange={vi.fn()}
        onRemove={vi.fn()}
      />
    </>
  );
}

describe("CartDialog", () => {
  it("shows server totals and sends quantity/remove actions", () => {
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    render(
      <CartDialog
        cart={cart}
        isOpen
        onCheckout={vi.fn()}
        onClose={vi.fn()}
        onQuantityChange={onQuantityChange}
        onRemove={onRemove}
      />,
    );

    const dialog = screen.getByRole("dialog", { name: "Your cart" });
    expect(within(dialog).getAllByText("₹398.00")).toHaveLength(2);
    fireEvent.click(within(dialog).getByRole("button", { name: "Increase Python Programming quantity" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Remove Python Programming" }));

    expect(onQuantityChange).toHaveBeenCalledWith("python-programming", 3);
    expect(onRemove).toHaveBeenCalledWith("python-programming");
  });

  it("supports Escape and returns focus to the cart trigger", () => {
    render(<CartHarness />);
    const trigger = screen.getByRole("button", { name: "Open cart" });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Your cart" });

    fireEvent.keyDown(dialog, { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("shows a clear empty-cart state", () => {
    render(
      <CartDialog
        cart={{ items: [], total: 0 }}
        isOpen
        onCheckout={vi.fn()}
        onClose={vi.fn()}
        onQuantityChange={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
  });
});
