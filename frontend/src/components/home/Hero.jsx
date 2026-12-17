import HeroArtwork from "./HeroArtwork.jsx";

const features = [
  ["layers", "Structured PDF Notes"],
  ["code", "Practical Examples"],
  ["target", "Interview Preparation"],
  ["briefcase", "Instant PDF Access"],
];

function FeatureIcon({ name }) {
  const paths = {
    layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />,
    code: <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12" />,
    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    briefcase: (
      <>
        <rect height="13" rx="2" width="18" x="3" y="8" />
        <path d="M9 8V5h6v3m-12 5h18m-11 0v2h4v-2" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function Hero() {
  return (
    <section
      className="hero-gradient relative isolate overflow-hidden rounded-b-[2rem] text-brand-text sm:rounded-b-[3rem]"
      id="home"
    >
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-4 lg:px-10 lg:py-12">
        <div className="relative z-20">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-border bg-white/75 px-4 py-2 text-xs font-semibold tracking-wide text-brand-muted backdrop-blur">
            <span aria-hidden="true" className="text-brand-highlight">✦</span>
            Future-ready learning, built around you
          </p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Learn. Build. Get Hired.
          </h1>
          <h2 className="mt-4 max-w-2xl text-2xl font-extrabold leading-tight text-brand-highlight sm:text-3xl lg:text-[2.1rem]">
            AI, Data &amp; GenAI{" "}
            <span className="relative inline-block pb-2">
              Engineering
              <span
                aria-hidden="true"
                className="hero-underline absolute bottom-0 left-0"
              />
            </span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-brand-muted sm:text-lg">
            Practical AI, Data and GenAI notes with examples and topics you can
            revisit as you build your understanding.
          </p>

          <ul className="mt-7 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {features.map(([icon, label]) => (
              <li
                className="flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border border-brand-border bg-white/80 px-3 py-3 text-center text-xs font-semibold leading-snug text-brand-text shadow-sm transition hover:-translate-y-1 hover:bg-white sm:text-sm"
                key={label}
              >
                <span className="text-brand-highlight">
                  <FeatureIcon name={icon} />
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>

          <a
            className="mt-7 inline-flex min-h-14 items-center gap-3 rounded-full bg-brand-dark px-5 py-3 text-sm font-extrabold text-brand-page shadow-[0_12px_30px_rgba(26,18,9,0.16)] transition hover:-translate-y-0.5 hover:bg-[#302414] sm:px-7 sm:text-base"
            href="#courses"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded-full bg-brand-gold text-sm text-brand-gold-text"
            >
              ▶
            </span>
            <span>Enroll Now - Live Classes</span>
            <span aria-hidden="true" className="text-xl">→</span>
          </a>
        </div>

        <div className="hero-art-fade relative mx-auto min-h-[300px] w-full max-w-[740px] sm:min-h-[420px] lg:min-h-[440px]">
          <HeroArtwork />
        </div>
      </div>
    </section>
  );
}

export default Hero;
