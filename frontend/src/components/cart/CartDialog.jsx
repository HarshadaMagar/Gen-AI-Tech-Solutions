import { useEffect, useRef } from "react";

function CartDialog({
  cart,
  isOpen,
  isCheckingOut,
  onClose,
  onCheckout,
  onRemove,
  onQuantityChange,
}) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();
    const dialog = closeButtonRef.current?.closest('[role="dialog"]');
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialog?.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog?.addEventListener("keydown", handleKeyDown);
    return () => {
      dialog?.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] grid items-end bg-brand-dark/50 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="cart-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-brand-border bg-brand-page p-5 shadow-2xl sm:rounded-3xl sm:p-7"
        role="dialog"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold text-brand-text" id="cart-title">
            Your cart
          </h2>
          <button
            aria-label="Close cart"
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-section text-xl text-brand-text hover:bg-brand-border"
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            ×
          </button>
        </div>
        {cart.items.length ? (
          <>
            <ul className="mt-5 divide-y divide-brand-border">
              {cart.items.map(({ material, quantity, lineTotal }) => (
                <li className="flex items-center justify-between gap-4 py-4" key={material.id}>
                  <div className="min-w-0">
                    <h3 className="font-bold text-brand-text">{material.title}</h3>
                    <p className="mt-1 text-sm text-brand-muted">₹{lineTotal.toFixed(2)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      aria-label={`Decrease ${material.title} quantity`}
                      className="grid h-8 w-8 place-items-center rounded-full border border-brand-border bg-white font-bold"
                      disabled={quantity <= 1}
                      onClick={() => onQuantityChange(material.id, quantity - 1)}
                      type="button"
                    >
                      −
                    </button>
                    <span aria-label="Quantity" className="min-w-5 text-center text-sm font-bold">
                      {quantity}
                    </span>
                    <button
                      aria-label={`Increase ${material.title} quantity`}
                      className="grid h-8 w-8 place-items-center rounded-full border border-brand-border bg-white font-bold"
                      disabled={quantity >= 10}
                      onClick={() => onQuantityChange(material.id, quantity + 1)}
                      type="button"
                    >
                      +
                    </button>
                    <button
                      aria-label={`Remove ${material.title}`}
                      className="ml-1 rounded-full px-2 py-1 text-sm font-semibold text-brand-highlight hover:bg-brand-section"
                      onClick={() => onRemove(material.id)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-brand-border pt-4">
              <span className="font-semibold text-brand-muted">Total</span>
              <span className="text-xl font-extrabold text-brand-text">₹{cart.total.toFixed(2)}</span>
            </div>
            <button
              className="mt-5 w-full rounded-xl bg-brand-gold px-4 py-3 font-extrabold text-brand-gold-text transition hover:bg-brand-gold-hover disabled:cursor-wait disabled:opacity-70"
              disabled={isCheckingOut}
              onClick={onCheckout}
              type="button"
            >
              {isCheckingOut ? "Preparing secure checkout..." : "Checkout securely"}
            </button>
            <p className="mt-3 text-center text-xs text-brand-muted">
              Payment is processed by Razorpay. Purchases unlock after verified payment.
            </p>
          </>
        ) : (
          <p className="py-12 text-center text-brand-muted">Your cart is empty.</p>
        )}
      </section>
    </div>
  );
}

export default CartDialog;
