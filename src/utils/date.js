export const WEEKDAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

function isValidDate(value) {
  return (
    value instanceof Date &&
    !Number.isNaN(value.getTime())
  );
}

export function getLocalYYYYMMDD(date) {
  if (!isValidDate(date)) {
    return "";
  }

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(date.getDate()).padStart(
    2,
    "0",
  );

  return `${year}-${month}-${day}`;
}

export function getMonthDays(year, month) {
  const hasValidValues =
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    month >= 0 &&
    month <= 11;

  if (!hasValidValues) {
    return {
      firstDay: 0,
      daysInMonth: 0,
    };
  }

  const firstDate = new Date(year, month, 1);
  const lastDate = new Date(year, month + 1, 0);

  if (
    !isValidDate(firstDate) ||
    !isValidDate(lastDate)
  ) {
    return {
      firstDay: 0,
      daysInMonth: 0,
    };
  }

  return {
    firstDay: firstDate.getDay(),
    daysInMonth: lastDate.getDate(),
  };
}