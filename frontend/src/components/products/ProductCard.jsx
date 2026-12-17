const BOOK_COVERS = {
  "rag-agentic-ai": "/images/covers/rag-agentic-ai.png",
  "python-programming": "/images/covers/python-programming.png",
  "machine-learning": "/images/covers/machine-learning.png",
  "langchain-langgraph": "/images/covers/langchain-langgraph.png",
  "genai-interview-guide": "/images/covers/genai-interview-guide.png",
  "full-stack-ai-engineering-roadmap":
    "/images/covers/full-stack-ai-engineering-roadmap.png",
};

const TITLE_COVERS = {
  "rag to agentic ai engineering": "/images/covers/rag-agentic-ai.png",
  "python programming": "/images/covers/python-programming.png",
  "machine learning": "/images/covers/machine-learning.png",
  "langchain and langgraph": "/images/covers/langchain-langgraph.png",
  "langchain & langgraph": "/images/covers/langchain-langgraph.png",
  "genai and llm interview guide": "/images/covers/genai-interview-guide.png",
  "genai & llm interview guide": "/images/covers/genai-interview-guide.png",
  "full stack ai engineering roadmap":
    "/images/covers/full-stack-ai-engineering-roadmap.png",
};

function getProductCover(product) {
  return (
    BOOK_COVERS[product.id] ||
    TITLE_COVERS[String(product.title || "").trim().toLowerCase()] ||
    null
  );
}

function ProductCard({
  isPurchased,
  isSignedIn,
  onAddToCart,
  onDownload,
  onPurchase,
  product,
}) {
  const isPdfAvailable = product.hasPdf === true;
  const isFree = product.price === 0;
  const canDownload = isPdfAvailable && (isPurchased || (isFree && isSignedIn));
  const coverImage = getProductCover(product);

  return (
    <article
      aria-label={`${product.title} PDF book`}
      id={product.id}
      className="group flex min-w-[250px] snap-center flex-col overflow-hidden rounded-3xl border border-brand-border bg-white p-3.5 shadow-[0_8px_24px_rgba(26,18,9,0.07)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(26,18,9,0.14)] sm:min-w-0"
    >
      <div
        aria-label={coverImage ? undefined : `${product.title} cover artwork`}
        className="relative flex h-48 items-center justify-center overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-brand-section via-[#F1E3C2] to-[#E8D19B] p-4"
        role={coverImage ? undefined : "img"}
      >
        <span aria-hidden="true" className="absolute -right-7 -top-8 h-36 w-36 rounded-full bg-brand-gold/20 blur-2xl" />
        <span className="absolute left-3 top-3 z-20 rounded-full bg-brand-gold px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-brand-gold-text">
          {product.badge}
        </span>
        {coverImage ? (
          <img
            alt={`${product.title} cover`}
            className="relative z-10 h-40 w-auto object-contain drop-shadow-[0_12px_18px_rgba(26,18,9,0.22)] transition duration-300 group-hover:scale-105"
            loading="lazy"
            src={coverImage}
          />
        ) : (
          <div className="relative flex h-36 w-28 -rotate-2 flex-col justify-between rounded-r-lg border-l-[5px] border-brand-gold bg-gradient-to-br from-[#302414] to-brand-dark p-3 shadow-[9px_12px_18px_rgba(0,0,0,0.25)] transition duration-300 group-hover:-rotate-1 group-hover:scale-105">
            <span className="text-[8px] font-bold uppercase tracking-[0.18em] text-brand-gold">
              Gen AI Tech
            </span>
            <span className="text-center text-xs font-extrabold leading-tight text-white">
              {product.title}
            </span>
            <span className="text-center text-[9px] font-semibold text-brand-page/80">
              {product.subtitle}
            </span>
            <span aria-hidden="true" className="absolute -bottom-1 right-2 text-2xl text-brand-gold">✦</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <h3 className="text-sm font-extrabold leading-snug text-brand-text">
          {product.title}
        </h3>
        <p className="mt-1 min-h-10 text-xs leading-5 text-brand-muted">
          {product.subtitle}
        </p>
        <div className="mt-2 flex items-center gap-2">
          {canDownload ? (
            <button
              aria-label={isFree
                ? `Download free PDF for ${product.title}`
                : `Download ${product.title} PDF`}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-dark px-3 py-2 text-sm font-bold text-brand-page shadow-sm transition hover:bg-[#302414]"
              onClick={() => onDownload?.(product)}
              type="button"
            >
              {isFree ? "Download free PDF" : "Download PDF"}
            </button>
          ) : product.price == null ? (
            <span className="text-sm font-bold text-brand-highlight">Pricing coming soon</span>
          ) : isFree ? (
            <span className="text-lg font-extrabold text-brand-text">Free</span>
          ) : (
            <>
              <span className="text-lg font-extrabold text-brand-text">₹{product.price}</span>
              {product.originalPrice != null && (
                <del className="text-xs font-medium text-brand-muted">₹{product.originalPrice}</del>
              )}
            </>
          )}
        </div>
        {product.rating == null ? (
          <p className="mt-1 min-h-4 text-[11px] text-brand-muted">New roadmap</p>
        ) : (
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-brand-muted">
            <span aria-label={`${product.rating} out of 5 stars`} className="font-bold text-brand-highlight">
              ★ {product.rating}
            </span>
            <span aria-hidden="true">·</span>
            <span>{product.students}</span>
          </p>
        )}
        {canDownload ? null : product.price == null ? (
          <button
            className="mt-4 min-h-11 w-full cursor-not-allowed rounded-xl bg-brand-section px-3 py-2 text-sm font-bold text-brand-muted"
            disabled
            type="button"
          >
            Coming Soon
          </button>
        ) : !isPdfAvailable ? (
          <button
            aria-label={`PDF coming soon for ${product.title}`}
            className="mt-4 min-h-11 w-full cursor-not-allowed rounded-xl bg-brand-section px-3 py-2 text-sm font-bold text-brand-muted"
            disabled
            type="button"
          >
            PDF coming soon
          </button>
        ) : isFree ? (
          <button
            aria-label={`Sign in to download free PDF for ${product.title}`}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-gold px-3 py-2 text-sm font-bold text-brand-gold-text shadow-sm transition hover:bg-brand-gold-hover hover:shadow-lg hover:shadow-brand-gold/20"
            onClick={() => onAddToCart?.(product)}
            type="button"
          >
            Sign in to download free PDF
          </button>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              aria-label={`Add ${product.title} to cart`}
              className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-brand-gold px-3 py-2 text-sm font-bold text-brand-gold-text shadow-sm transition hover:bg-brand-gold-hover hover:shadow-lg hover:shadow-brand-gold/20"
              onClick={() => onAddToCart?.(product)}
              type="button"
            >
              <span aria-hidden="true">＋</span>
              Add to Cart
            </button>
            <button
              aria-label={`Purchase ${product.title}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-dark px-3 py-2 text-sm font-bold text-brand-page shadow-sm transition hover:bg-[#302414]"
              onClick={() => onPurchase?.(product)}
              type="button"
            >
              Purchase
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default ProductCard;
