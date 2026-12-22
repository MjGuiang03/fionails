"use client";

import { useEffect, useId, useRef } from "react";

// Native <dialog> as a modal. The browser traps focus and returns it to the opener on close.
// compact: smaller header and padding, for long forms.
export function Dialog({ open, onClose, title, description, children, footer, size = "md", labelledBy, compact = false }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const width = { sm: "sm:max-w-md", md: "sm:max-w-xl", lg: "sm:max-w-3xl" }[size];

  return (
    <dialog
      ref={ref}
      className="fi-dialog m-auto"
      aria-labelledby={labelledBy ?? titleId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose?.();
      }}
    >
      {open && (
        <div
          className={`fi-dialog-panel flex w-screen flex-col bg-white sm:w-[92vw] sm:rounded-[28px] sm:shadow-[0_30px_80px_rgb(0_0_0/0.18)] ${width}`}
        >
          <header className={`flex items-start justify-between gap-4 ${compact ? "px-5 pt-4 pb-1 sm:px-6 sm:pt-5" : "px-6 pt-6 pb-2 sm:px-8 sm:pt-8"}`}>
            <div>
              {title && (
                <h2 id={titleId} className={compact ? "text-[24px] sm:text-[26px]" : "text-[28px] sm:text-[32px]"}>
                  {title}
                </h2>
              )}
              {description && <p className="mt-1 text-muted">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`grid shrink-0 place-items-center rounded-full bg-tile text-ink hover:bg-[#e8e8ed] ${compact ? "size-9" : "size-11"}`}
              aria-label="Close"
            >
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </header>
          <div className={`min-h-0 flex-1 overflow-y-auto ${compact ? "px-5 pb-5 sm:px-6" : "px-6 pb-6 sm:px-8"}`}>{children}</div>
          {footer && (
            <footer className={`border-t border-line/70 ${compact ? "px-5 py-3 sm:px-6" : "px-6 py-4 sm:px-8"}`}>{footer}</footer>
          )}
        </div>
      )}
    </dialog>
  );
}
