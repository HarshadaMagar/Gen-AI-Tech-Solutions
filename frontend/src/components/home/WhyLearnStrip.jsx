const benefits = [
  ["⌂", "Industry-focused Content"],
  ["⌘", "Practical Examples & Code"],
  ["◇", "Project-based Learning"],
  ["◎", "Interview Ready"],
  ["↓", "Instant PDF Access"],
  ["✓", "Trusted by Learners"],
];

function WhyLearnStrip() {
  return (
    <section className="bg-brand-page px-3 py-8 sm:px-6 sm:py-12" id="why-learn">
      <div className="mx-auto grid max-w-7xl items-center gap-6 rounded-[2rem] border border-brand-border bg-brand-section p-5 shadow-sm sm:p-7 lg:grid-cols-[1.05fr_3fr] lg:gap-8">
        <div className="flex items-center gap-5 lg:border-r lg:border-brand-border lg:pr-8">
          <h2 className="max-w-xs text-2xl font-extrabold leading-tight tracking-tight text-brand-highlight sm:text-3xl">
            Why Learn With Gen AI Tech Solutions?
          </h2>
          <span aria-hidden="true" className="hidden h-16 w-px bg-brand-border sm:block lg:hidden" />
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {benefits.map(([icon, label]) => (
            <li className="flex flex-col items-center gap-2 text-center" key={label}>
              <span aria-hidden="true" className="text-3xl font-semibold text-brand-highlight sm:text-4xl">
                {icon}
              </span>
              <span className="max-w-[9rem] text-xs font-bold leading-snug text-brand-text sm:text-sm">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default WhyLearnStrip;
