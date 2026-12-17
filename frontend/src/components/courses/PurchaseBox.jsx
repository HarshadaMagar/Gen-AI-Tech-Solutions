function PurchaseBox({
  course,
  isPurchased = false,
  inCart = false,
  onAddToCart,
  onBuyNow,
  onOpenMyLearning,
}) {
  const hasDiscount =
    typeof course.oldPrice === "number" && course.oldPrice > course.price;
  const discountPercent = hasDiscount
    ? Math.round(((course.oldPrice - course.price) / course.oldPrice) * 100)
    : 0;

  return (
    <aside
      aria-label="Course purchase options"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-border bg-white px-4 py-3 shadow-[0_-10px_28px_rgba(26,18,9,0.14)] lg:sticky lg:top-4 lg:rounded-3xl lg:border lg:p-6 lg:shadow-sm"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 lg:max-w-none lg:gap-4">
        <div className="hidden overflow-hidden rounded-2xl border border-brand-border bg-brand-dark lg:block">
          <img
            alt={`${course.title} preview cover`}
            className="aspect-[16/9] w-full object-cover"
            loading="lazy"
            src={course.coverImage}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl font-extrabold text-brand-text lg:text-3xl">
              ₹{course.price}
            </span>
            {hasDiscount && (
              <del className="text-sm font-semibold text-brand-muted">
                ₹{course.oldPrice}
              </del>
            )}
            {discountPercent > 0 && (
              <span className="rounded-full bg-brand-section px-2.5 py-0.5 text-xs font-extrabold text-brand-success">
                {discountPercent}% off
              </span>
            )}
          </div>
        </div>

        {isPurchased ? (
          <button
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-dark px-4 py-3 text-sm font-extrabold text-brand-page transition hover:bg-[#302414]"
            onClick={() => onOpenMyLearning?.(course)}
            type="button"
          >
            Open in My Learning
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
            <button
              aria-label={`Add ${course.title} to cart from details`}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-gold px-4 py-3 text-sm font-extrabold text-brand-gold-text shadow-sm transition hover:bg-brand-gold-hover"
              onClick={() => onAddToCart?.(course)}
              type="button"
            >
              {inCart ? "In Cart" : "Add to Cart"}
            </button>
            <button
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-dark px-4 py-3 text-sm font-extrabold text-brand-page transition hover:bg-[#302414]"
              onClick={() => onBuyNow?.(course)}
              type="button"
            >
              Buy now
            </button>
          </div>
        )}

        <p className="text-xs font-semibold text-brand-muted lg:text-center">
          7-day refund guarantee
          <span className="hidden lg:inline"> · Free PDF handbook included</span>
        </p>
      </div>
    </aside>
  );
}

export default PurchaseBox;
