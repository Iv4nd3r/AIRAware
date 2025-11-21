import { ShieldAlert, RefreshCcw } from "lucide-react";

export const ErrorBanner = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-5">
    <div className="flex items-center gap-3 text-red-200">
      <ShieldAlert />
      <span>{message}</span>
    </div>
    <button
      onClick={onRetry}
      className="px-4 py-2 bg-red-500/20 hover:bg-red-500/40 rounded-lg text-sm transition-colors flex items-center gap-2"
    >
      <RefreshCcw size={16} /> Retry
    </button>
  </div>
);
