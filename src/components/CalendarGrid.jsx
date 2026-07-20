import { useRef } from "react";
import {
  getLocalYYYYMMDD,
  getMonthDays,
  WEEKDAYS,
} from "../utils/date";
import CalendarDay from "./CalendarDay";

function getSafeMonth(currentMonth) {
  const isValidDate =
    currentMonth instanceof Date &&
    !Number.isNaN(currentMonth.getTime());

  if (isValidDate) {
    return currentMonth;
  }

  const today = new Date();

  return new Date(
    today.getFullYear(),
    today.getMonth(),
    1,
  );
}

function createCalendarDays(year, month) {
  const { firstDay, daysInMonth } = getMonthDays(
    year,
    month,
  );

  const days = [];

  const previousMonthDays = new Date(
    year,
    month,
    0,
  ).getDate();

  for (
    let index = firstDay - 1;
    index >= 0;
    index -= 1
  ) {
    const date = new Date(
      year,
      month - 1,
      previousMonthDays - index,
    );

    days.push({
      key: getLocalYYYYMMDD(date),
      dayNumber: date.getDate(),
      isCurrentMonth: false,
    });
  }

  for (
    let day = 1;
    day <= daysInMonth;
    day += 1
  ) {
    const date = new Date(year, month, day);

    days.push({
      key: getLocalYYYYMMDD(date),
      dayNumber: day,
      isCurrentMonth: true,
    });
  }

  const remainingCells = 42 - days.length;

  for (
    let day = 1;
    day <= remainingCells;
    day += 1
  ) {
    const date = new Date(
      year,
      month + 1,
      day,
    );

    days.push({
      key: getLocalYYYYMMDD(date),
      dayNumber: day,
      isCurrentMonth: false,
    });
  }

  return days;
}

function getAppointmentCounts(appointments) {
  const counts = new Map();

  if (!Array.isArray(appointments)) {
    return counts;
  }

  appointments.forEach((appointment) => {
    if (
      !appointment ||
      typeof appointment.date !== "string"
    ) {
      return;
    }

    const currentCount =
      counts.get(appointment.date) ?? 0;

    counts.set(
      appointment.date,
      currentCount + 1,
    );
  });

  return counts;
}

export default function CalendarGrid({
  currentMonth,
  selectedDate,
  appointments = [],
  onSelectDate,
  onNavigateDate,
}) {
  const dayRefs = useRef(new Map());

  const safeMonth = getSafeMonth(currentMonth);
  const year = safeMonth.getFullYear();
  const month = safeMonth.getMonth();

  const todayKey = getLocalYYYYMMDD(new Date());
  const days = createCalendarDays(year, month);

  const appointmentCounts =
    getAppointmentCounts(appointments);

  const isSelectedDateVisible = days.some(
    (day) => day.key === selectedDate,
  );

  const firstCurrentMonthDay = days.find(
    (day) => day.isCurrentMonth,
  );

  const focusableDateKey = isSelectedDateVisible
    ? selectedDate
    : firstCurrentMonthDay?.key;

  const monthLabel = safeMonth.toLocaleDateString(
    "en-GB",
    {
      month: "long",
      year: "numeric",
    },
  );

  function setDayRef(dateKey, element) {
    if (element) {
      dayRefs.current.set(dateKey, element);
      return;
    }

    dayRefs.current.delete(dateKey);
  }

  function handleKeyDown(event, dateKey) {
    const keyOffsets = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowUp: -7,
      ArrowDown: 7,
    };

    const offset = keyOffsets[event.key];

    if (typeof offset !== "number") {
      return;
    }

    event.preventDefault();

    const nextDate = new Date(
      `${dateKey}T12:00:00`,
    );

    if (Number.isNaN(nextDate.getTime())) {
      return;
    }

    nextDate.setDate(
      nextDate.getDate() + offset,
    );

    const nextDateKey =
      getLocalYYYYMMDD(nextDate);

    onNavigateDate(nextDate);

    if (
      typeof window !== "undefined" &&
      typeof window.requestAnimationFrame ===
        "function"
    ) {
      window.requestAnimationFrame(() => {
        dayRefs.current
          .get(nextDateKey)
          ?.focus();
      });
    }
  }

  return (
    <div
      aria-label={`Calendar for ${monthLabel}`}
      className="w-full"
    >
      <div className="mb-2 grid grid-cols-7 gap-1 md:gap-2">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            aria-hidden="true"
            className="py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {days.map((day) => (
          <CalendarDay
            key={day.key}
            dateKey={day.key}
            dayNumber={day.dayNumber}
            isCurrentMonth={day.isCurrentMonth}
            isToday={day.key === todayKey}
            isSelected={
              day.key === selectedDate
            }
            isFocusable={
              day.key === focusableDateKey
            }
            appointmentCount={
              appointmentCounts.get(day.key) ??
              0
            }
            buttonRef={(element) =>
              setDayRef(day.key, element)
            }
            onClick={onSelectDate}
            onKeyDown={handleKeyDown}
          />
        ))}
      </div>
    </div>
  );
}