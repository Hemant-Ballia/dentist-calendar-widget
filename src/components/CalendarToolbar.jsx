import {
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function getMonthYear(currentMonth) {
  const isValidDate =
    currentMonth instanceof Date &&
    !Number.isNaN(currentMonth.getTime());

  if (!isValidDate) {
    return "Calendar";
  }

  return currentMonth.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

export default function CalendarToolbar({
  currentMonth,
  onPrev,
  onNext,
  onToday,
}) {
  const monthYear = getMonthYear(currentMonth);

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h2
        aria-live="polite"
        aria-atomic="true"
        className="text-xl font-semibold text-slate-900"
      >
        {monthYear}
      </h2>

      <nav
        aria-label="Calendar navigation"
        className="flex items-center gap-2"
      >
        <button
          type="button"
          onClick={onToday}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-teal-200 focus-visible:ring-offset-2"
        >
          <Calendar
            size={16}
            aria-hidden="true"
          />
          Today
        </button>

        <button
          type="button"
          onClick={onPrev}
          aria-label="Go to previous month"
          title="Previous month"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-slate-300 bg-white p-2 text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-teal-200 focus-visible:ring-offset-2"
        >
          <ChevronLeft
            size={20}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Go to next month"
          title="Next month"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-slate-300 bg-white p-2 text-slate-700 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-teal-200 focus-visible:ring-offset-2"
        >
          <ChevronRight
            size={20}
            aria-hidden="true"
          />
        </button>
      </nav>
    </div>
  );
}