import {
  Clock,
  Edit2,
  Trash2,
} from "lucide-react";

const validStatuses = [
  "scheduled",
  "completed",
  "cancelled",
];

const statusStyles = {
  scheduled:
    "border-slate-300 bg-slate-50 text-slate-700",
  completed:
    "border-teal-200 bg-teal-50 text-teal-800",
  cancelled:
    "border-slate-300 bg-slate-100 text-slate-600",
};

const statusLabels = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function AppointmentCard({
  appointment,
  isSaving = false,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  if (
    !appointment ||
    typeof appointment !== "object"
  ) {
    return null;
  }

  const {
    id,
    patientName,
    time,
    treatment,
    notes,
    status,
  } = appointment;

  const safeStatus = validStatuses.includes(status)
    ? status
    : "scheduled";

  const safePatientName =
    typeof patientName === "string" &&
    patientName.trim()
      ? patientName
      : "Unnamed patient";

  const safeTreatment =
    typeof treatment === "string" &&
    treatment.trim()
      ? treatment
      : "Treatment details unavailable";

  const safeTime =
    typeof time === "string" && time.trim()
      ? time
      : "Time unavailable";

  const safeNotes =
    typeof notes === "string"
      ? notes.trim()
      : "";

  const titleId = `appointment-${id}-title`;

  function handleStatusChange(event) {
    const newStatus = event.target.value;

    if (
      isSaving ||
      !validStatuses.includes(newStatus) ||
      newStatus === safeStatus
    ) {
      return;
    }

    onStatusChange?.(id, newStatus);
  }

  function handleEdit() {
    if (isSaving) {
      return;
    }

    onEdit?.(appointment);
  }

  function handleDelete() {
    if (isSaving) {
      return;
    }

    onDelete?.(id);
  }

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={isSaving}
      className="flex min-w-0 flex-col gap-3 rounded-lg border border-l-4 border-slate-200 border-l-teal-600 bg-white p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            id={titleId}
            className="break-words text-base font-semibold text-slate-900"
          >
            {safePatientName}
          </h3>

          <p className="mt-1 break-words text-sm text-slate-600">
            {safeTreatment}
          </p>
        </div>

        <span
          className={`shrink-0 rounded border px-2 py-1 text-xs font-medium ${statusStyles[safeStatus]}`}
        >
          {statusLabels[safeStatus]}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Clock
          size={16}
          aria-hidden="true"
          className="shrink-0"
        />

        {safeTime === "Time unavailable" ? (
          <span>{safeTime}</span>
        ) : (
          <time dateTime={safeTime}>
            {safeTime}
          </time>
        )}
      </div>

      {safeNotes && (
        <p className="whitespace-pre-wrap break-words rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          {safeNotes}
        </p>
      )}

      <div className="mt-1 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div>
          <label
            htmlFor={`status-${id}`}
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Status
          </label>

          <select
            id={`status-${id}`}
            value={safeStatus}
            onChange={handleStatusChange}
            disabled={isSaving}
            aria-label={`Change status for ${safePatientName}`}
            className="min-h-11 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus-visible:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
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
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleEdit}
            disabled={isSaving}
            aria-label={`Edit appointment for ${safePatientName}`}
            title="Edit appointment"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-500 outline-none hover:bg-slate-100 hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-teal-200 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Edit2
              size={17}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isSaving}
            aria-label={`Delete appointment for ${safePatientName}`}
            title="Delete appointment"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-500 outline-none hover:bg-slate-100 hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-teal-200 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2
              size={17}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
}