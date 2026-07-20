function getDateLabel(dateKey) {
  if (
    typeof dateKey !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
  ) {
    return "Calendar date";
  }

  const [year, month, day] = dateKey
    .split("-")
    .map(Number);

  const date = new Date(year, month - 1, day, 12);

  const isValidDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  if (!isValidDate) {
    return "Calendar date";
  }

  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function CalendarDay({
  dateKey,
  dayNumber,
  isCurrentMonth,
  isToday,
  isSelected,
  isFocusable,
  appointmentCount = 0,
  buttonRef,
  onClick,
  onKeyDown,
}) {
  let dayStyle =
    "border-slate-200 bg-white text-slate-900 hover:bg-slate-50";

  if (!isCurrentMonth) {
    dayStyle =
      "border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100";
  }

  if (isSelected) {
    dayStyle =
      "border-teal-700 bg-teal-700 text-white hover:bg-teal-700";
  } else if (isToday) {
    dayStyle =
      "border-2 border-teal-600 bg-white text-teal-800 hover:bg-teal-50";
  }

  const safeAppointmentCount =
    Number.isInteger(appointmentCount) &&
    appointmentCount > 0
      ? appointmentCount
      : 0;

  const appointmentText =
    safeAppointmentCount === 1
      ? "1 appointment"
      : `${safeAppointmentCount} appointments`;

  const dateLabel = getDateLabel(dateKey);

  const accessibleLabel = [
    dateLabel,
    isToday ? "today" : "",
    safeAppointmentCount > 0
      ? appointmentText
      : "no appointments",
  ]
    .filter(Boolean)
    .join(", ");

  const alignmentClass =
    safeAppointmentCount > 0
      ? ""
      : "justify-center";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => onClick(dateKey)}
      onKeyDown={(event) =>
        onKeyDown(event, dateKey)
      }
      tabIndex={isFocusable ? 0 : -1}
      aria-label={accessibleLabel}
      aria-pressed={isSelected}
      aria-current={isToday ? "date" : undefined}
      className={`relative flex min-h-12 w-full flex-col items-center rounded-lg border p-2 outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 md:min-h-16 lg:min-h-18 ${alignmentClass} ${dayStyle} ${
        isToday && isSelected
          ? "ring-2 ring-teal-400 ring-offset-2"
          : ""
      }`}
    >
      <span className="text-sm font-medium">
        {dayNumber}
      </span>

      {safeAppointmentCount > 0 && (
        <span
          aria-hidden="true"
          className={`mt-auto w-full truncate rounded px-1 py-0.5 text-center text-xs font-medium ${
            isSelected
              ? "bg-teal-800 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {safeAppointmentCount === 1
            ? "1 appt"
            : `${safeAppointmentCount} appts`}
        </span>
      )}
    </button>
  );
}