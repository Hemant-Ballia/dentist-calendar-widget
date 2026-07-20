import { Search } from "lucide-react";

const inputClass =
  "min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus-visible:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-100";

const validStatusFilters = [
  "all",
  "scheduled",
  "completed",
  "cancelled",
];

function cleanSearchValue(value) {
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
    .slice(0, 100);
}

export default function SearchFilter({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
}) {
  const safeSearchQuery =
    typeof searchQuery === "string"
      ? searchQuery
      : "";

  const safeStatusFilter =
    validStatusFilters.includes(statusFilter)
      ? statusFilter
      : "all";

  function handleSearchChange(event) {
    const cleanValue = cleanSearchValue(
      event.target.value,
    );

    setSearchQuery(cleanValue);
  }

  function handleStatusChange(event) {
    const { value } = event.target;

    setStatusFilter(
      validStatusFilters.includes(value)
        ? value
        : "all",
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="relative flex-1">
        <label
          htmlFor="appointment-search"
          className="sr-only"
        >
          Search appointments
        </label>

        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id="appointment-search"
          name="appointmentSearch"
          type="search"
          value={safeSearchQuery}
          onChange={handleSearchChange}
          placeholder="Search appointments"
          maxLength={100}
          autoComplete="off"
          spellCheck="false"
          className={`${inputClass} pl-9`}
        />
      </div>

      <div className="w-full sm:w-48">
        <label
          htmlFor="status-filter"
          className="sr-only"
        >
          Filter appointments by status
        </label>

        <select
          id="status-filter"
          name="statusFilter"
          value={safeStatusFilter}
          onChange={handleStatusChange}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="all">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
    </div>
  );
}