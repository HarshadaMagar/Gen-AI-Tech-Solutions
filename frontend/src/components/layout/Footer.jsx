import BrandLogo from "../common/BrandLogo.jsx";

const instagramUrl = "https://www.instagram.com/genaitechacademy?utm_source=ig_web_button_share_sheet&avpt=ZDNlZDc0MzIxNw==";

function InstagramIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <rect height="17" rx="5" stroke="currentColor" strokeWidth="1.8" width="17" x="3.5" y="3.5" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.5" cy="6.8" fill="currentColor" r="1.1" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3l-5-6.5L6.2 21H3l7.3-8.4L2.8 3h6.5l4.5 6L18.9 3Zm-1.1 16h1.7L8.3 4.9H6.5L17.8 19Z" />
    </svg>
  );
}

function Footer() {
  return (
    <footer className="bg-brand-section text-brand-text" id="about">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-10 lg:py-16">
        <div>
          <a
            aria-label="Gen AI Tech Solutions home"
            className="inline-flex rounded-xl border border-brand-border bg-white/70 px-3 py-2"
            href="#home"
          >
            <BrandLogo />
          </a>
          <p className="mt-4 max-w-sm text-sm leading-6 text-brand-muted">
            Practical learning for the next generation of AI, data, and GenAI
            engineers.
          </p>
          <a
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-highlight hover:text-brand-text"
            href="#study-materials"
          >
            Browse PDF notes <span aria-hidden="true">→</span>
          </a>
        </div>
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-highlight">
            Explore
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-brand-muted">
            <li><a className="transition hover:text-brand-highlight" href="#study-materials">PDF Notes</a></li>
            <li><a className="transition hover:text-brand-highlight" href="#why-learn">Why Learn With Us</a></li>
            <li><a className="transition hover:text-brand-highlight" href="/admin">Admin dashboard</a></li>
            <li><a className="transition hover:text-brand-highlight" href="#home">Back to top</a></li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-highlight">
            Our focus
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-brand-muted">
            <li>Artificial Intelligence</li>
            <li>Data Engineering</li>
            <li>Generative AI</li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-highlight">
            Contact
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-brand-muted">
            <li>
              <a className="transition hover:text-brand-highlight" href="mailto:genaitechsolutions5@gmail.com">
                genaitechsolutions5@gmail.com
              </a>
            </li>
            <li>
              <a className="transition hover:text-brand-highlight" href="tel:+919657303763">
                +91 9657303763
              </a>
            </li>
          </ul>
          <h3 className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-highlight">
            Follow us
          </h3>
          <div aria-label="Social media" className="mt-3 flex items-start gap-5">
            <div className="flex flex-col items-center gap-2">
              <span className="h-6 w-6 text-brand-highlight">
                <InstagramIcon />
              </span>
              <a
                className="text-sm text-brand-muted underline-offset-4 transition hover:text-brand-highlight hover:underline"
                href={instagramUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Instagram
              </a>
            </div>
            <span aria-label="Twitter" className="h-6 w-6 text-brand-highlight" role="img">
              <TwitterIcon />
            </span>
          </div>
        </div>
      </div>
      <div className="border-t border-brand-border px-5 py-4 text-center text-xs text-brand-muted">
        © {new Date().getFullYear()} Gen AI Tech Solutions. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
