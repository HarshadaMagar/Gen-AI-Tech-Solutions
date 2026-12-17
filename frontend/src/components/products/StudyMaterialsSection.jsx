import { studyMaterials } from "../../data/studyMaterials.js";
import ProductCard from "./ProductCard.jsx";

function StudyMaterialsSection({
  items = studyMaterials,
  error,
  isLoading,
  onAddToCart,
  onDownload,
  onPurchase,
  onRetry,
  purchasedMaterialIds = new Set(),
  isSignedIn = false,
}) {
  return (
    <section className="bg-brand-page py-14 sm:py-20" id="study-materials">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-1 text-3xl text-brand-highlight">▤</span>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-highlight">
                Digital study resources
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-brand-text sm:text-3xl">
                Explore Study Materials{" "}
                <span className="text-brand-highlight">(PDF Books)</span>
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-brand-muted">
                Practical PDF study material with clear pricing and secure digital access. Paid downloads open after purchase.
              </p>
            </div>
          </div>
          <a
            className="mb-1 shrink-0 text-sm font-bold text-brand-highlight transition hover:text-brand-dark sm:text-base"
            href="#study-materials"
          >
            View All <span aria-hidden="true">→</span>
          </a>
        </div>

        {error ? (
          <div className="rounded-2xl border border-brand-border bg-white p-8 text-center">
            <p className="text-brand-muted">{error}</p>
            <button
              className="mt-4 rounded-full bg-brand-gold px-5 py-2.5 text-sm font-bold text-brand-gold-text hover:bg-brand-gold-hover"
              onClick={onRetry}
              type="button"
            >
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <p className="rounded-2xl border border-brand-border bg-white p-8 text-center text-brand-muted" role="status">
            Loading study materials...
          </p>
        ) : items.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <ProductCard
                isPurchased={purchasedMaterialIds.has(product.id)}
                isSignedIn={isSignedIn}
                key={product.id}
                onAddToCart={onAddToCart}
                onDownload={onDownload}
                onPurchase={onPurchase}
                product={product}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-brand-border bg-white p-8 text-center text-brand-muted">
            No study materials match your search. Try another title or topic.
          </p>
        )}
      </div>
    </section>
  );
}

export default StudyMaterialsSection;
