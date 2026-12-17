import { useEffect, useId, useRef, useState } from "react";
import CurriculumAccordion from "./CurriculumAccordion.jsx";
import PurchaseBox from "./PurchaseBox.jsx";

function CourseDetails({
  course,
  isPurchased = false,
  inCart = false,
  onClose,
  onAddToCart,
  onBuyNow,
  onOpenMyLearning,
}) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const faqBaseId = useId();

  useEffect(() => {
    if (!course) return undefined;

    setOpenFaqIndex(0);
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll(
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

    const dialog = dialogRef.current;
    dialog?.addEventListener("keydown", handleKeyDown);
    return () => {
      dialog?.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [course, onClose]);

  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-[75] grid items-end overflow-y-auto bg-brand-dark/70 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        aria-labelledby="course-details-title"
        aria-modal="true"
        className="relative my-auto max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-t-3xl border border-brand-border bg-brand-page shadow-2xl sm:rounded-3xl"
        ref={dialogRef}
        role="dialog"
      >
        {/* 1. Header */}
        <header className="border-b border-brand-border bg-brand-dark px-5 py-6 text-brand-page sm:px-8 sm:py-8">
          <div className="flex items-start justify-between gap-4">
            <div className="max-w-3xl">
              <span className="inline-block rounded-full bg-brand-gold px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-gold-text">
                {course.badge}
              </span>
              <h2
                className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                id="course-details-title"
              >
                {course.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-brand-page/85 sm:text-base">
                {course.tagline}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-brand-page/90 sm:text-sm">
                <span className="font-bold text-brand-gold">
                  ★ {course.rating}
                </span>
                <span>{course.students}</span>
                <span>Language: {course.language}</span>
                <span>Level: {course.level}</span>
                <span>Last updated: {course.lastUpdated}</span>
              </div>
            </div>
            <button
              aria-label="Close course details"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 text-xl text-white transition hover:bg-white/25"
              onClick={onClose}
              ref={closeButtonRef}
              type="button"
            >
              ×
            </button>
          </div>
        </header>

        <div className="mx-auto grid gap-8 px-5 py-6 pb-32 sm:px-8 sm:py-8 sm:pb-32 lg:grid-cols-[1fr_340px] lg:pb-8">
          <div className="min-w-0 space-y-8">
            {/* 2. Overview */}
            <section aria-labelledby="course-overview-heading">
              <h3
                className="text-xl font-extrabold text-brand-text"
                id="course-overview-heading"
              >
                Overview
              </h3>
              <div className="mt-3 space-y-3 text-sm leading-7 text-brand-muted">
                {course.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>

            {/* 3. What you'll learn */}
            <section
              aria-labelledby="course-learn-heading"
              className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6"
            >
              <h3
                className="text-xl font-extrabold text-brand-text"
                id="course-learn-heading"
              >
                What you’ll learn
              </h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.learn.map((point) => (
                  <li
                    className="flex items-start gap-2.5 text-sm leading-6 text-brand-text"
                    key={point}
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 font-extrabold text-brand-success"
                    >
                      ✓
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 4. Who it's for & Requirements */}
            <section className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-border bg-white p-5">
                <h3 className="text-lg font-extrabold text-brand-text">
                  Who this course is for
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-brand-muted">
                  {course.audience.map((item) => (
                    <li className="flex items-start gap-2" key={item}>
                      <span aria-hidden="true" className="text-brand-highlight">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-brand-border bg-white p-5">
                <h3 className="text-lg font-extrabold text-brand-text">
                  Requirements
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-brand-muted">
                  {course.requirements.map((item) => (
                    <li className="flex items-start gap-2" key={item}>
                      <span aria-hidden="true" className="text-brand-highlight">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 5. Curriculum */}
            <section aria-labelledby="course-curriculum-heading">
              <h3
                className="mb-3 text-xl font-extrabold text-brand-text"
                id="course-curriculum-heading"
              >
                Curriculum
              </h3>
              <CurriculumAccordion courseId={course.id} modules={course.modules} />
            </section>

            {/* 6. Live classes */}
            <section aria-labelledby="course-live-heading">
              <h3
                className="text-xl font-extrabold text-brand-text"
                id="course-live-heading"
              >
                Upcoming live classes
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {course.liveClasses.map((live) => (
                  <div
                    className="rounded-2xl border border-brand-border bg-white p-4"
                    key={`${live.date}-${live.topic}`}
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-brand-highlight">
                      {live.date} · {live.time}
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-brand-text">
                      {live.topic}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 7. Projects you will build */}
            <section aria-labelledby="course-projects-heading">
              <h3
                className="text-xl font-extrabold text-brand-text"
                id="course-projects-heading"
              >
                Projects you will build
              </h3>
              <div className="mt-3 grid gap-3">
                {course.projects.map((project, index) => (
                  <div
                    className="rounded-2xl border border-brand-border bg-white p-4"
                    key={project.title}
                  >
                    <h4 className="text-sm font-extrabold text-brand-text">
                      Project {index + 1}: {project.title}
                    </h4>
                    <p className="mt-1 text-sm text-brand-muted">
                      {project.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 8. What's included */}
            <section
              aria-labelledby="course-includes-heading"
              className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6"
            >
              <h3
                className="text-xl font-extrabold text-brand-text"
                id="course-includes-heading"
              >
                What’s included
              </h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {course.includes.map((item) => (
                  <li
                    className="flex items-start gap-2.5 text-sm text-brand-text"
                    key={item}
                  >
                    <span aria-hidden="true" className="font-bold text-brand-highlight">
                      ✦
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 9. Instructor */}
            <section
              aria-labelledby="course-instructor-heading"
              className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6"
            >
              <h3
                className="text-xl font-extrabold text-brand-text"
                id="course-instructor-heading"
              >
                Instructor
              </h3>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  alt={course.instructor.name}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-brand-gold object-cover"
                  loading="lazy"
                  src={course.instructor.avatar}
                />
                <div>
                  <h4 className="text-base font-extrabold text-brand-text">
                    {course.instructor.name}
                  </h4>
                  <p className="text-xs font-bold text-brand-highlight">
                    {course.instructor.role}
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-brand-muted">
                    {course.instructor.bio}
                  </p>
                </div>
              </div>
            </section>

            {/* 10. FAQs */}
            <section aria-labelledby="course-faq-heading">
              <h3
                className="mb-3 text-xl font-extrabold text-brand-text"
                id="course-faq-heading"
              >
                Frequently asked questions
              </h3>
              <div className="divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-white">
                {course.faqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  const triggerId = `${faqBaseId}-faq-btn-${index}`;
                  const panelId = `${faqBaseId}-faq-panel-${index}`;
                  return (
                    <div key={faq.q}>
                      <h4>
                        <button
                          aria-controls={panelId}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-bold text-brand-text transition hover:bg-brand-section/50"
                          id={triggerId}
                          onClick={() =>
                            setOpenFaqIndex((current) =>
                              current === index ? -1 : index,
                            )
                          }
                          type="button"
                        >
                          <span>{faq.q}</span>
                          <span aria-hidden="true" className="text-brand-highlight">
                            {isOpen ? "−" : "+"}
                          </span>
                        </button>
                      </h4>
                      <div
                        aria-labelledby={triggerId}
                        className="px-4 pb-4 text-sm leading-6 text-brand-muted"
                        hidden={!isOpen}
                        id={panelId}
                        role="region"
                      >
                        {faq.a}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* 11. Purchase box (sticky desktop / bottom bar mobile) */}
          <div>
            <PurchaseBox
              course={course}
              inCart={inCart}
              isPurchased={isPurchased}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
              onOpenMyLearning={onOpenMyLearning}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default CourseDetails;
