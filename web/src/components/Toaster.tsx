"use client";

import { Check } from "lucide-react";
import { dismissToast, pauseToast, resumeToast, useToast } from "@/lib/toast";

/** The bar at the bottom of the screen for short messages, like "Chat deleted · Undo". */
export function Toaster() {
  const toast = useToast();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[max(20px,env(safe-area-inset-bottom))] z-[70] flex justify-center px-4"
    >
      {toast && (
        <div
          key={toast.id}
          onMouseEnter={pauseToast}
          onMouseLeave={resumeToast}
          onFocus={pauseToast}
          onBlur={resumeToast}
          className="pointer-events-auto flex max-w-[420px] animate-toast-in items-center gap-3 rounded-full border border-white/10 bg-deep-teal py-1.5 pr-1.5 pl-2 text-[15px] text-warm-white shadow-[0_12px_32px_rgba(15,47,43,0.35)] motion-reduce:animate-none dark:border-transparent dark:bg-warm-white dark:text-dark-teal dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-honey dark:bg-dark-teal/10 dark:text-dark-teal">
            <Check size={16} strokeWidth={2.2} />
          </span>
          <span className="min-w-0 truncate pr-1">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.run();
                dismissToast();
              }}
              className="h-9 shrink-0 rounded-full bg-honey px-4 text-[14px] font-semibold text-dark-teal hover:bg-[#fde6bd] dark:bg-dark-teal dark:text-honey dark:hover:bg-deep-teal"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
