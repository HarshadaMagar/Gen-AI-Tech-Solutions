function summarizeCourseMeta(course) {
  const lectures = course.modules.reduce(
    (sum, mod) => sum + mod.lectures.length,
    0,
  );
  const totalMinutes = course.modules.reduce(
    (sum, mod) =>
      sum + mod.lectures.reduce((modSum, lec) => modSum + lec.minutes, 0),
    0,
  );
  const hours = (totalMinutes / 60).toFixed(1).replace(/\.0$/, "");
  const liveCount = course.liveClasses.length;
  return { lectures, hours, liveCount };
}

function CourseCard({
  course,
  isPurchased = false,
  onSelectCourse,
  onAddToCart,
  onOpenMyLearning,
}) {
  const { lectures, hours, liveCount } = summarizeCourseMeta(course);
  const isBestseller = course.badge.toLowerCase() === "bestseller";

  return (
    <article
      aria-label={`${course.title} course`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-brand-border bg-white p-3.5 shadow-[0_8px_24px_rgba(26,18,9,0.07)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(26,18,9,0.14)]"
      id={course.id}
    >
      <button
        aria-label={`View details for ${course.title} course`}
        className="relative block overflow-hidden rounded-[1.25rem] bg-brand-dark text-left"
        onClick={() => onSelectCourse?.(course)}
        type="button"
      >
        <img
          alt={`${course.title} course cover`}
          className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
          src={course.coverImage}
        />
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow-sm ${
            isBestseller
              ? "bg-brand-gold text-brand-gold-text"
              : "bg-brand-page text-brand-highlight"
          }`}
        >
          {course.badge}
        </span>
      </button>

      <div className="flex flex-1 flex-col pt-4">
        <h3
          aria-label={`${course.title} course`}
          className="text-sm font-extrabold leading-snug text-brand-text"
        >
          <button
            className="text-left transition hover:text-brand-highlight"
            onClick={() => onSelectCourse?.(course)}
            type="button"
          >
            {course.title}
          </button>
        </h3>

        <p
          className="mt-1 truncate text-xs leading-5 text-brand-muted"
          title={course.tagline}
        >
          {course.tagline}
        </p>

        <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-brand-muted">
          <span>{lectures} lectures</span>
          <span aria-hidden="true">·</span>
          <span>{hours} hrs</span>
          <span aria-hidden="true">·</span>
          <span>{liveCount} live classes</span>
          <span aria-hidden="true">·</span>
          <span>{course.level}</span>
        </p>

        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-brand-muted">
          <span
            aria-label={`${course.rating} out of 5 stars`}
            className="font-bold text-brand-highlight"
          >
            ★ {course.rating}
          </span>
          <span aria-hidden="true">·</span>
          <span>{course.students}</span>
        </p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-brand-text">
            ₹{course.price}
          </span>
          {course.oldPrice != null && (
            <del className="text-xs font-medium text-brand-muted">
              ₹{course.oldPrice}
            </del>
          )}
        </div>

        <div className="mt-auto pt-4">
          {isPurchased ? (
            <button
              aria-label={`Open ${course.title} in My Learning`}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-dark px-3 py-2 text-sm font-bold text-brand-page shadow-sm transition hover:bg-[#302414]"
              onClick={() => onOpenMyLearning?.(course)}
              type="button"
            >
              Open in My Learning
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                aria-label={`Details for ${course.title}`}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-border bg-brand-page px-3 py-2 text-sm font-bold text-brand-text transition hover:border-brand-highlight hover:bg-brand-section"
                onClick={() => onSelectCourse?.(course)}
                type="button"
              >
                Details
              </button>
              <button
                aria-label={`Add ${course.title} course to cart`}
                className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-brand-gold px-3 py-2 text-sm font-bold text-brand-gold-text shadow-sm transition hover:bg-brand-gold-hover hover:shadow-lg hover:shadow-brand-gold/20"
                onClick={() => onAddToCart?.(course)}
                type="button"
              >
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default CourseCard;
