function BrandLogo({ compact = false, inverse = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        aria-hidden="true"
        className={`h-10 w-10 shrink-0 ${inverse ? "text-brand-gold" : "text-brand-highlight"}`}
        fill="none"
        viewBox="0 0 40 40"
      >
        <path
          d="M19.9 7.3c-2.8-3.3-8-2.1-9 2.1-3.8-.2-6.1 3.9-4.1 7.1-3.1 2.6-2 7.6 1.8 8.7-.6 4.1 3.4 7.2 7.2 5.3 1.2 2.8 5.1 2.7 6.1-.1V8.1c-.4-.4-1.1-.7-2-.8Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M20.1 7.3c2.8-3.3 8-2.1 9 2.1 3.8-.2 6.1 3.9 4.1 7.1 3.1 2.6 2 7.6-1.8 8.7.6 4.1-3.4 7.2-7.2 5.3-1.2 2.8-5.1 2.7-6.1-.1V8.1c.4-.4 1.1-.7 2-.8Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M13 13h4m-6 7h6m-4 6h4m6-13h4m-4 7h6m-6 6h4M20 5v30"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.7"
        />
      </svg>
      {!compact && (
        <span className={`flex flex-col text-[0.72rem] font-extrabold leading-[1.05] tracking-[0.08em] ${inverse ? "text-brand-page" : "text-brand-dark"} sm:text-xs`}>
          <span>GEN AI TECH</span>
          <span>SOLUTIONS</span>
        </span>
      )}
    </span>
  );
}

export default BrandLogo;
