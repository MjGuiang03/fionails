"use client";

import { Dialog } from "./dialog";
import { Button } from "./button";

// Asks before a change that is hard to undo (cancel a booking, delete a design).
export function ConfirmDialog({ open, title, message, confirmLabel, danger = false, busy = false, onConfirm, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="quiet" onClick={onClose} disabled={busy}>
            Keep it
          </Button>
          <Button variant={danger ? "dark" : "primary"} onClick={onConfirm} disabled={busy}>
            {busy ? "Working…" : confirmLabel}
          </Button>
        </div>
      }
    >
      <p className="text-muted">{message}</p>
    </Dialog>
  );
}
