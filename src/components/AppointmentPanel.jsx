import SearchFilter from "./SearchFilter";
import AppointmentForm from "./AppointmentForm";
import AppointmentList from "./AppointmentList";

function formatSelectedDate(dateKey) {
  if (
    typeof dateKey !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
  ) {
    return "Selected Date";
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
    return "Selected Date";
  }

  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function AppointmentPanel({
  selectedDate,
  appointments = [],
  filteredAppointments = [],
  isFiltering,
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  editingAppointment,
  isSaving,
  formVersion = 0,
  onSave,
  onCancelEdit,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const appointmentList = Array.isArray(appointments)
    ? appointments
    : [];

  const visibleAppointments = Array.isArray(
    filteredAppointments,
  )
    ? filteredAppointments
    : [];

  const displayDate = formatSelectedDate(selectedDate);

  const totalAppointments = appointmentList.filter(
    (appointment) =>
      appointment?.date === selectedDate,
  ).length;

  const visibleCount = visibleAppointments.length;

  const countText = isFiltering
    ? `${visibleCount} of ${totalAppointments} appointments shown`
    : `${totalAppointments} ${
        totalAppointments === 1
          ? "appointment"
          : "appointments"
      }`;

  const emptyMessage = isFiltering
    ? "No appointments match your search or status filter."
    : "No appointments scheduled for this date.";

  const formKey = editingAppointment?.id
    ? `edit-${editingAppointment.id}`
    : `add-${selectedDate}-${formVersion}`;

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="selected-date-heading"
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6"
      >
        <div>
          <h2
            id="selected-date-heading"
            className="text-lg font-semibold text-slate-900"
          >
            {displayDate}
          </h2>

          <p
            aria-live="polite"
            className="mt-1 text-sm text-slate-600"
          >
            {countText}
          </p>
        </div>

        <SearchFilter
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
        />
      </section>

      <section
        aria-label={
          editingAppointment
            ? "Edit appointment"
            : "Add appointment"
        }
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6"
      >
        <AppointmentForm
          key={formKey}
          selectedDate={selectedDate}
          editingAppointment={
            editingAppointment
          }
          appointments={appointmentList}
          isSaving={isSaving}
          onSave={onSave}
          onCancelEdit={onCancelEdit}
        />
      </section>

      <section
        aria-labelledby="appointment-list-heading"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6"
      >
        <h3
          id="appointment-list-heading"
          className="mb-4 text-base font-semibold text-slate-900"
        >
          {isFiltering
            ? "Filtered Appointments"
            : "Appointments"}
        </h3>

        <AppointmentList
          appointments={visibleAppointments}
          isSaving={isSaving}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          emptyMessage={emptyMessage}
        />
      </section>
    </div>
  );
}