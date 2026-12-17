import { courses as defaultCourses } from "../../data/courses.js";
import CourseCard from "./CourseCard.jsx";

function CoursesSection({
  items = defaultCourses,
  purchasedCourseIds = new Set(),
  onSelectCourse,
  onAddToCart,
  onOpenMyLearning,
}) {
  return (
    <section
      className="border-b border-brand-border bg-brand-section/50 py-14 sm:py-20"
      id="courses"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-1 text-3xl text-brand-highlight">
              ▶
            </span>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-highlight">
                Structured video cohorts
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-brand-text sm:text-3xl">
                Courses
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-brand-muted">
                Recorded lectures, live classes and projects, with a free handbook included.
              </p>
            </div>
          </div>
          <a
            className="mb-1 shrink-0 text-sm font-bold text-brand-highlight transition hover:text-brand-dark sm:text-base"
            href="#courses"
          >
            View All <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((course) => (
            <CourseCard
              course={course}
              isPurchased={purchasedCourseIds.has(course.id)}
              key={course.id}
              onAddToCart={onAddToCart}
              onOpenMyLearning={onOpenMyLearning}
              onSelectCourse={onSelectCourse}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default CoursesSection;
