import { useId, useState } from "react";

function formatDuration(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (!hrs) return `${mins} min`;
  return mins ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function CurriculumAccordion({ modules = [], courseId = "course" }) {
  const [openIndices, setOpenIndices] = useState(() => new Set([0]));
  const baseId = useId();

  const allExpanded = modules.length > 0 && openIndices.size === modules.length;

  const toggleModule = (index) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenIndices(new Set());
    } else {
      setOpenIndices(new Set(modules.map((_, idx) => idx)));
    }
  };

  const totalLectures = modules.reduce((sum, mod) => sum + mod.lectures.length, 0);
  const totalMinutes = modules.reduce(
    (sum, mod) =>
      sum + mod.lectures.reduce((modSum, lec) => modSum + lec.minutes, 0),
    0,
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-brand-muted">
          {modules.length} modules · {totalLectures} lectures · {formatDuration(totalMinutes)} total
        </p>
        <button
          className="text-xs font-bold text-brand-highlight underline underline-offset-4 transition hover:text-brand-text"
          onClick={toggleAll}
          type="button"
        >
          {allExpanded ? "Collapse all modules" : "Expand all modules"}
        </button>
      </div>

      <div className="divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-white">
        {modules.map((mod, index) => {
          const isOpen = openIndices.has(index);
          const triggerId = `${baseId}-${courseId}-mod-btn-${index}`;
          const panelId = `${baseId}-${courseId}-mod-panel-${index}`;
          const moduleMinutes = mod.lectures.reduce((sum, lec) => sum + lec.minutes, 0);

          return (
            <div key={mod.title}>
              <h4>
                <button
                  aria-controls={panelId}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 bg-brand-page/60 px-4 py-3.5 text-left transition hover:bg-brand-section/70"
                  id={triggerId}
                  onClick={() => toggleModule(index)}
                  type="button"
                >
                  <span className="flex items-center gap-2.5 text-sm font-extrabold text-brand-text">
                    <span
                      aria-hidden="true"
                      className="inline-block w-4 text-xs text-brand-highlight"
                    >
                      {isOpen ? "▾" : "▸"}
                    </span>
                    <span>{mod.title}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-brand-muted">
                    {mod.lectures.length} lectures · {formatDuration(moduleMinutes)}
                  </span>
                </button>
              </h4>

              <div
                aria-labelledby={triggerId}
                className="bg-white px-4 py-2"
                hidden={!isOpen}
                id={panelId}
                role="region"
              >
                <ul className="divide-y divide-brand-border/60">
                  {mod.lectures.map((lecture) => (
                    <li
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                      key={lecture.title}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-section text-[11px] font-bold text-brand-highlight"
                        >
                          {lecture.type === "live" ? "●" : "▶"}
                        </span>
                        <span className="font-medium text-brand-text">
                          {lecture.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {lecture.preview && (
                          <span className="rounded-full bg-brand-gold/25 px-2.5 py-0.5 text-[11px] font-extrabold text-brand-highlight">
                            Free preview
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold capitalize ${
                            lecture.type === "live"
                              ? "bg-brand-dark text-brand-page"
                              : "bg-brand-section text-brand-muted"
                          }`}
                        >
                          {lecture.type}
                        </span>
                        <span className="min-w-12 text-right text-xs font-semibold text-brand-muted">
                          {lecture.minutes} min
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CurriculumAccordion;
