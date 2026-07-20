import { useState } from "react";
import { sanitizeText } from "../utils/sanitize";

const inputClass =
  "min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus-visible:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

const errorClass =
  "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100";

const validStatuses = [
  "scheduled",
  "completed",
  "cancelled",
];

const textLimits = {
  patientName: 80,
  treatment: 120,
  notes: 500,
};

function cleanInputValue(value, maxLength) {
  return Array.from(String(value))
    .filter((character) => {
      const code = character.charCodeAt(0);

      return (
        code === 9 ||
        code === 10 ||
        code === 13 ||
        (code >= 32 && code !== 127)
      );
    })
    .join("")
    .replace(/[<>]/g, "")
    .slice(0, maxLength);
}

function createInitialForm(
  selectedDate,
  editingAppointment,
) {
  if (editingAppointment) {
    return {
      patientName:
        editingAppointment.patientName ?? "",
      date:
        editingAppointment.date ?? selectedDate,
      time: editingAppointment.time ?? "",
      treatment:
        editingAppointment.treatment ?? "",
      notes: editingAppointment.notes ?? "",
      status: validStatuses.includes(
        editingAppointment.status,
      )
        ? editingAppointment.status
        : "scheduled",
    };
  }

  return {
    patientName: "",
    date: selectedDate,
    time: "",
    treatment: "",
    notes: "",
    status: "scheduled",
  };
}

function isValidDate(value) {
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
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(
    value,
  );
}

export default function AppointmentForm({
  selectedDate,
  editingAppointment,
  appointments = [],
  isSaving,
  onSave,
  onCancelEdit,
}) {
  const [formData, setFormData] = useState(() =>
    createInitialForm(
      selectedDate,
      editingAppointment,
    ),
  );

  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    const maxLength = textLimits[name];

    const nextValue = maxLength
      ? cleanInputValue(value, maxLength)
      : value;

    setFormData((currentData) => ({
      ...currentData,
      [name]: nextValue,
    }));

    if (errors[name]) {
      setErrors((currentErrors) => {
        const nextErrors = {
          ...currentErrors,
        };

        delete nextErrors[name];

        return nextErrors;
      });
    }
  }

  function getCleanFormData() {
    return {
      patientName: sanitizeText(
        formData.patientName,
        80,
      ),
      date: String(formData.date).trim(),
      time: String(formData.time).trim(),
      treatment: sanitizeText(
        formData.treatment,
        120,
      ),
      notes: sanitizeText(
        formData.notes,
        500,
      ),
      status: String(formData.status)
        .trim()
        .toLowerCase(),
    };
  }

  function validate(cleanData) {
    const newErrors = {};

    if (!cleanData.patientName) {
      newErrors.patientName =
        "Patient name is required.";
    }

    if (!cleanData.date) {
      newErrors.date = "Date is required.";
    } else if (!isValidDate(cleanData.date)) {
      newErrors.date = "Enter a valid date.";
    }

    if (!cleanData.time) {
      newErrors.time = "Time is required.";
    } else if (!isValidTime(cleanData.time)) {
      newErrors.time = "Enter a valid time.";
    }

    if (!cleanData.treatment) {
      newErrors.treatment =
        "Treatment is required.";
    }

    if (
      !validStatuses.includes(cleanData.status)
    ) {
      newErrors.status =
        "Select a valid status.";
    }

    if (
      !newErrors.date &&
      !newErrors.time &&
      cleanData.status !== "cancelled"
    ) {
      const appointmentList = Array.isArray(
        appointments,
      )
        ? appointments
        : [];

      const hasConflict = appointmentList.some(
        (appointment) =>
          appointment.date === cleanData.date &&
          appointment.time === cleanData.time &&
          appointment.status !== "cancelled" &&
          appointment.id !==
            editingAppointment?.id,
      );

      if (hasConflict) {
        newErrors.time =
          "An appointment already exists at this date and time.";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    const cleanData = getCleanFormData();

    if (!validate(cleanData)) {
      return;
    }

    onSave(cleanData);
  }

  function handleCancel() {
    if (isSaving) {
      return;
    }

    setErrors({});
    onCancelEdit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isSaving}
      className="flex flex-col gap-4"
    >
      <h3 className="text-base font-semibold text-slate-900">
        {editingAppointment
          ? "Edit Appointment"
          : "Add Appointment"}
      </h3>

      <div>
        <label
          htmlFor="patientName"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Patient Name
        </label>

        <input
          id="patientName"
          name="patientName"
          type="text"
          value={formData.patientName}
          onChange={handleChange}
          maxLength={80}
          autoComplete="name"
          required
          disabled={isSaving}
          aria-invalid={Boolean(
            errors.patientName,
          )}
          aria-describedby={
            errors.patientName
              ? "patientName-error"
              : undefined
          }
          className={`${inputClass} ${
            errors.patientName
              ? errorClass
              : ""
          }`}
        />

        {errors.patientName && (
          <p
            id="patientName-error"
            role="alert"
            className="mt-1 text-xs font-medium text-red-600"
          >
            {errors.patientName}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="date"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Date
          </label>

          <input
            id="date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            required
            disabled={isSaving}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={
              errors.date
                ? "date-error"
                : undefined
            }
            className={`${inputClass} ${
              errors.date ? errorClass : ""
            }`}
          />

          {errors.date && (
            <p
              id="date-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {errors.date}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="time"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Time
          </label>

          <input
            id="time"
            name="time"
            type="time"
            value={formData.time}
            onChange={handleChange}
            required
            disabled={isSaving}
            aria-invalid={Boolean(errors.time)}
            aria-describedby={
              errors.time
                ? "time-error"
                : undefined
            }
            className={`${inputClass} ${
              errors.time ? errorClass : ""
            }`}
          />

          {errors.time && (
            <p
              id="time-error"
              role="alert"
              className="mt-1 text-xs font-medium text-red-600"
            >
              {errors.time}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="treatment"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Treatment / Reason
        </label>

        <input
          id="treatment"
          name="treatment"
          type="text"
          value={formData.treatment}
          onChange={handleChange}
          maxLength={120}
          autoComplete="off"
          required
          disabled={isSaving}
          aria-invalid={Boolean(
            errors.treatment,
          )}
          aria-describedby={
            errors.treatment
              ? "treatment-error"
              : undefined
          }
          className={`${inputClass} ${
            errors.treatment
              ? errorClass
              : ""
          }`}
        />

        {errors.treatment && (
          <p
            id="treatment-error"
            role="alert"
            className="mt-1 text-xs font-medium text-red-600"
          >
            {errors.treatment}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="status"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Status
        </label>

        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          required
          disabled={isSaving}
          aria-invalid={Boolean(errors.status)}
          aria-describedby={
            errors.status
              ? "status-error"
              : undefined
          }
          className={`${inputClass} cursor-pointer ${
            errors.status ? errorClass : ""
          }`}
        >
          <option value="scheduled">
            Scheduled
          </option>

          <option value="completed">
            Completed
          </option>

          <option value="cancelled">
            Cancelled
          </option>
        </select>

        {errors.status && (
          <p
            id="status-error"
            role="alert"
            className="mt-1 text-xs font-medium text-red-600"
          >
            {errors.status}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="notes"
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          Notes (Optional)
        </label>

        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          maxLength={500}
          rows={3}
          disabled={isSaving}
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="mt-2 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
        {editingAppointment && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSaving}
            className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancel Edit
          </button>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="min-h-11 w-full min-w-40 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white outline-none hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isSaving
            ? "Saving..."
            : editingAppointment
              ? "Update Appointment"
              : "Add Appointment"}
        </button>
      </div>

      {isSaving && (
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="text-right text-sm text-slate-600"
        >
          Saving appointment...
        </p>
      )}
    </form>
  );
}