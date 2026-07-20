import { WifiOff } from "lucide-react";

export default function OfflineBanner({ isOnline }) {
  if (isOnline !== false) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="mb-6 flex items-center gap-3 rounded-lg border border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-800 sm:text-base"
    >
      <WifiOff
        size={20}
        aria-hidden="true"
        className="shrink-0 text-slate-500"
      />

      <p>
        <span className="font-semibold text-slate-900">
          You are offline.
        </span>{" "}
        You can continue managing appointments on this device.
      </p>
    </div>
  );
}