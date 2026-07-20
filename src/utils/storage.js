import { sanitizeText } from "./sanitize";

const STORAGE_KEY = "dentist_calendar_appointments";

const VALID_STATUSES = [
  "scheduled",
  "completed",
  "cancelled",
];

function getBrowserStorage() {
  if (
    typeof window === "undefined" ||
    !window.localStorage
  ) {
    return null;
  }

  return window.localStorage;
}

function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function isValidDate(value) {
  if (typeof value !== "string") {
    return false;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    value,
  );

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function isValidTime(value) {
  return (
    typeof value === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  );
}

function normalizeTimestamp(value, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return date.toISOString();
}

function normalizeAppointment(appointment) {
  if (!isPlainObject(appointment)) {
    return null;
  }

  const id = sanitizeText(appointment.id, 100);

  const patientName = sanitizeText(
    appointment.patientName,
    80,
  );

  const treatment = sanitizeText(
    appointment.treatment,
    120,
  );

  const notes = sanitizeText(
    appointment.notes,
    500,
  );

  const date =
    typeof appointment.date === "string"
      ? appointment.date.trim()
      : "";

  const time =
    typeof appointment.time === "string"
      ? appointment.time.trim()
      : "";

  const status =
    typeof appointment.status === "string"
      ? appointment.status.trim().toLowerCase()
      : "";

  const createdAt = normalizeTimestamp(
    appointment.createdAt,
  );

  if (
    !id ||
    !patientName ||
    !treatment ||
    !isValidDate(date) ||
    !isValidTime(time) ||
    !VALID_STATUSES.includes(status) ||
    !createdAt
  ) {
    return null;
  }

  const updatedAt = normalizeTimestamp(
    appointment.updatedAt,
    createdAt,
  );

  return {
    id,
    patientName,
    date,
    time,
    treatment,
    notes,
    status,
    createdAt,
    updatedAt,
  };
}

function normalizeAppointmentList(appointments) {
  const cleanAppointments = [];
  const usedIds = new Set();

  for (const appointment of appointments) {
    const cleanAppointment =
      normalizeAppointment(appointment);

    if (!cleanAppointment) {
      continue;
    }

    if (usedIds.has(cleanAppointment.id)) {
      continue;
    }

    usedIds.add(cleanAppointment.id);
    cleanAppointments.push(cleanAppointment);
  }

  return cleanAppointments;
}

export function loadAppointments() {
  const storage = getBrowserStorage();

  if (!storage) {
    return [];
  }

  try {
    const storedData = storage.getItem(STORAGE_KEY);

    if (!storedData) {
      return [];
    }

    const parsedData = JSON.parse(storedData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return normalizeAppointmentList(parsedData);
  } catch {
    return [];
  }
}

export function saveAppointments(appointments) {
  if (!Array.isArray(appointments)) {
    return false;
  }

  const storage = getBrowserStorage();

  if (!storage) {
    return false;
  }

  const cleanAppointments =
    normalizeAppointmentList(appointments);

  if (cleanAppointments.length !== appointments.length) {
    return false;
  }

  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify(cleanAppointments),
    );

    return true;
  } catch {
    return false;
  }
}