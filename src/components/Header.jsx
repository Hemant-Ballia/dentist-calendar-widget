import { CalendarPlus } from "lucide-react";

export default function Header() {
  return (
    <header className="mb-6 flex items-center gap-3">
      <div className="shrink-0 rounded-lg bg-teal-50 p-2 text-teal-700">
        <CalendarPlus
          size={24}
          strokeWidth={2}
          aria-hidden="true"
        />
      </div>

      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Dentist Calendar Widget
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          Manage clinic appointments
        </p>
      </div>
    </header>
  );
}