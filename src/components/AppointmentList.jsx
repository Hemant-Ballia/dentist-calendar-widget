import AppointmentCard from "./AppointmentCard";

export default function AppointmentList({
  appointments = [],
  isSaving = false,
  onEdit,
  onDelete,
  onStatusChange,
  emptyMessage = "No appointments found.",
}) {
  const appointmentList = Array.isArray(appointments)
    ? appointments
    : [];

  if (appointmentList.length === 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600"
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <ul
      aria-label="Appointment list"
      className="flex flex-col gap-4"
    >
      {appointmentList.map((appointment) => (
        <li key={appointment.id}>
          <AppointmentCard
            appointment={appointment}
            isSaving={isSaving}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        </li>
      ))}
    </ul>
  );
}