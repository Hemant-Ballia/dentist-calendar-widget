import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Header from "./components/Header";
import OfflineBanner from "./components/OfflineBanner";
import CalendarToolbar from "./components/CalendarToolbar";
import CalendarGrid from "./components/CalendarGrid";
import AppointmentPanel from "./components/AppointmentPanel";
import {
  loadAppointments,
  saveAppointments,
} from "./utils/storage";
import { getLocalYYYYMMDD } from "./utils/date";
import { sanitizeText } from "./utils/sanitize";
import { trackEvent } from "./utils/analytics";

const validStatuses = [
  "scheduled",
  "completed",
  "cancelled",
];

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function getCurrentMonth() {
  const today = new Date();

  return new Date(
    today.getFullYear(),
    today.getMonth(),
    1,
  );
}

function getInitialOnlineStatus() {
  if (typeof navigator === "undefined") {
    return true;
  }

  return navigator.onLine;
}

function getInitialAppointments() {
  const storedAppointments = loadAppointments();

  return Array.isArray(storedAppointments)
    ? storedAppointments
    : [];
}

function parseDateKey(dateKey) {
  if (
    typeof dateKey !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
  ) {
    return null;
  }

  const [year, month, day] = dateKey
    .split("-")
    .map(Number);

  const date = new Date(year, month - 1, day, 12);

  const isValid =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  return isValid ? date : null;
}

function isValidTime(time) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

function createAppointmentId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function cleanAppointmentData(data) {
  return {
    patientName: sanitizeText(
      data?.patientName,
      80,
    ),
    date:
      typeof data?.date === "string"
        ? data.date.trim()
        : "",
    time:
      typeof data?.time === "string"
        ? data.time.trim()
        : "",
    treatment: sanitizeText(
      data?.treatment,
      120,
    ),
    notes: sanitizeText(data?.notes, 500),
    status:
      typeof data?.status === "string"
        ? data.status.trim().toLowerCase()
        : "",
  };
}

function isValidAppointmentData(data) {
  return (
    Boolean(data.patientName) &&
    Boolean(parseDateKey(data.date)) &&
    isValidTime(data.time) &&
    Boolean(data.treatment) &&
    validStatuses.includes(data.status)
  );
}

export default function App() {
  const [isOnline, setIsOnline] = useState(
    getInitialOnlineStatus,
  );

  const [appointments, setAppointments] =
    useState(getInitialAppointments);

  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalYYYYMMDD(new Date()),
  );

  const [currentMonth, setCurrentMonth] = useState(
    getCurrentMonth,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");

  const [editingAppointment, setEditingAppointment] =
    useState(null);

  const [isSaving, setIsSaving] = useState(false);
  const [formVersion, setFormVersion] = useState(0);

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener(
        "online",
        handleOnline,
      );

      window.removeEventListener(
        "offline",
        handleOffline,
      );
    };
  }, []);

  useEffect(() => {
    saveAppointments(appointments);
  }, [appointments]);

  function handlePrevMonth() {
    setCurrentMonth(
      (month) =>
        new Date(
          month.getFullYear(),
          month.getMonth() - 1,
          1,
        ),
    );

    trackEvent("calendar_month_changed");
  }

  function handleNextMonth() {
    setCurrentMonth(
      (month) =>
        new Date(
          month.getFullYear(),
          month.getMonth() + 1,
          1,
        ),
    );

    trackEvent("calendar_month_changed");
  }

  function handleToday() {
    const today = new Date();

    setCurrentMonth(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1,
      ),
    );

    setSelectedDate(getLocalYYYYMMDD(today));
    setEditingAppointment(null);

    trackEvent("today_selected");
  }

  function handleSelectDate(dateKey) {
    const selected = parseDateKey(dateKey);

    if (!selected) {
      return;
    }

    setSelectedDate(dateKey);
    setEditingAppointment(null);

    const isDifferentMonth =
      selected.getMonth() !==
        currentMonth.getMonth() ||
      selected.getFullYear() !==
        currentMonth.getFullYear();

    if (isDifferentMonth) {
      setCurrentMonth(
        new Date(
          selected.getFullYear(),
          selected.getMonth(),
          1,
        ),
      );
    }

    trackEvent("calendar_date_selected");
  }

  function handleNavigateDate(date) {
    if (!(date instanceof Date)) {
      return;
    }

    if (Number.isNaN(date.getTime())) {
      return;
    }

    handleSelectDate(getLocalYYYYMMDD(date));
  }

  function hasAppointmentConflict(
    appointmentData,
    editingId,
  ) {
    if (appointmentData.status === "cancelled") {
      return false;
    }

    return appointments.some(
      (appointment) =>
        appointment.date === appointmentData.date &&
        appointment.time === appointmentData.time &&
        appointment.status !== "cancelled" &&
        appointment.id !== editingId,
    );
  }

  async function handleSaveAppointment(
    appointmentData,
  ) {
    if (isSaving) {
      return false;
    }

    const cleanData =
      cleanAppointmentData(appointmentData);

    if (!isValidAppointmentData(cleanData)) {
      toast.error(
        "Please check the appointment details.",
      );

      return false;
    }

    const editingId = editingAppointment?.id ?? null;

    if (
      hasAppointmentConflict(
        cleanData,
        editingId,
      )
    ) {
      toast.error(
        "An appointment already exists at this date and time.",
      );

      return false;
    }

    setIsSaving(true);

    try {
      await wait(400);

      const currentTime = new Date().toISOString();

      if (editingId) {
        setAppointments((currentAppointments) =>
          currentAppointments.map((appointment) =>
            appointment.id === editingId
              ? {
                  ...appointment,
                  ...cleanData,
                  updatedAt: currentTime,
                }
              : appointment,
          ),
        );

        setEditingAppointment(null);
        toast.success("Appointment updated.");
        trackEvent("appointment_updated");
      } else {
        const newAppointment = {
          ...cleanData,
          id: createAppointmentId(),
          createdAt: currentTime,
          updatedAt: currentTime,
        };

        setAppointments((currentAppointments) => [
          ...currentAppointments,
          newAppointment,
        ]);

        toast.success("Appointment added.");
        trackEvent("appointment_added");
      }

      setSelectedDate(cleanData.date);

      const appointmentDate = parseDateKey(
        cleanData.date,
      );

      if (appointmentDate) {
        setCurrentMonth(
          new Date(
            appointmentDate.getFullYear(),
            appointmentDate.getMonth(),
            1,
          ),
        );
      }

      setFormVersion(
        (currentVersion) => currentVersion + 1,
      );

      return true;
    } catch (error) {
      console.error(
        "Failed to save appointment:",
        error,
      );

      toast.error(
        "Unable to save the appointment.",
      );

      return false;
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete(appointmentId) {
    if (isSaving) {
      toast.error(
        "Please wait for the current save to finish.",
      );

      return;
    }

    const appointmentExists = appointments.some(
      (appointment) =>
        appointment.id === appointmentId,
    );

    if (!appointmentExists) {
      return;
    }

    const shouldDelete = window.confirm(
      "Are you sure you want to delete this appointment?",
    );

    if (!shouldDelete) {
      return;
    }

    setAppointments((currentAppointments) =>
      currentAppointments.filter(
        (appointment) =>
          appointment.id !== appointmentId,
      ),
    );

    if (editingAppointment?.id === appointmentId) {
      setEditingAppointment(null);
    }

    toast.success("Appointment deleted.");
    trackEvent("appointment_deleted");
  }

  function handleStatusChange(
    appointmentId,
    newStatus,
  ) {
    if (isSaving) {
      toast.error(
        "Please wait for the current save to finish.",
      );

      return;
    }

    if (!validStatuses.includes(newStatus)) {
      toast.error("Select a valid status.");
      return;
    }

    const appointment = appointments.find(
      (item) => item.id === appointmentId,
    );

    if (!appointment) {
      return;
    }

    if (appointment.status === newStatus) {
      return;
    }

    setAppointments((currentAppointments) =>
      currentAppointments.map((item) =>
        item.id === appointmentId
          ? {
              ...item,
              status: newStatus,
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    );

    toast.success("Appointment status updated.");
    trackEvent("appointment_status_changed");
  }

  function handleSearchQueryChange(value) {
    const cleanValue = sanitizeText(
      typeof value === "string" ? value : "",
      100,
    );

    setSearchQuery(cleanValue);
  }

  function handleStatusFilterChange(value) {
    const allowedFilters = [
      "all",
      ...validStatuses,
    ];

    setStatusFilter(
      allowedFilters.includes(value) ? value : "all",
    );
  }

  const normalizedQuery = searchQuery.toLowerCase();

  const isFiltering =
    normalizedQuery.length > 0 ||
    statusFilter !== "all";

  const filteredAppointments = appointments
    .filter(
      (appointment) =>
        appointment.date === selectedDate,
    )
    .filter((appointment) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        String(
          appointment.patientName ?? "",
        )
          .toLowerCase()
          .includes(normalizedQuery) ||
        String(
          appointment.treatment ?? "",
        )
          .toLowerCase()
          .includes(normalizedQuery) ||
        String(appointment.notes ?? "")
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesStatus =
        statusFilter === "all" ||
        appointment.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((firstAppointment, secondAppointment) => {
      const timeComparison =
        firstAppointment.time.localeCompare(
          secondAppointment.time,
        );

      if (timeComparison !== 0) {
        return timeComparison;
      }

      return firstAppointment.patientName.localeCompare(
        secondAppointment.patientName,
      );
    });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8">
        <Header />

        <OfflineBanner isOnline={isOnline} />

        <main
          aria-label="Dentist appointment calendar"
          className="grid items-start gap-6 pb-12 xl:grid-cols-[minmax(0,1.55fr)_minmax(360px,1fr)]"
        >
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <CalendarToolbar
              currentMonth={currentMonth}
              onPrev={handlePrevMonth}
              onNext={handleNextMonth}
              onToday={handleToday}
            />

            <CalendarGrid
              currentMonth={currentMonth}
              selectedDate={selectedDate}
              appointments={appointments}
              onSelectDate={handleSelectDate}
              onNavigateDate={handleNavigateDate}
            />
          </section>

          <aside className="min-w-0">
            <AppointmentPanel
              selectedDate={selectedDate}
              appointments={appointments}
              filteredAppointments={
                filteredAppointments
              }
              isFiltering={isFiltering}
              searchQuery={searchQuery}
              setSearchQuery={
                handleSearchQueryChange
              }
              statusFilter={statusFilter}
              setStatusFilter={
                handleStatusFilterChange
              }
              editingAppointment={
                editingAppointment
              }
              isSaving={isSaving}
              formVersion={formVersion}
              onSave={handleSaveAppointment}
              onCancelEdit={() =>
                setEditingAppointment(null)
              }
              onEdit={setEditingAppointment}
              onDelete={handleDelete}
              onStatusChange={
                handleStatusChange
              }
            />
          </aside>
        </main>
      </div>
    </div>
  );
}