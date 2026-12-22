"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAdminApi } from "@/features/admin/use-admin-api";
import { DesignFormDialog } from "./design-form-dialog";
import { ColorSwatches } from "./color-swatches";
import { formatPrice } from "@/lib/money";

// Add, edit, delete, and turn designs on or off. Clients see changes on the next page load.
export function DesignsManager({ designs, onDesignsChange, notify }) {
  const call = useAdminApi();
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = adding, object = editing
  const [toDelete, setToDelete] = useState(null);
  const [busyId, setBusyId] = useState("");

  const reload = async () => {
    const data = await call("/api/admin/designs");
    onDesignsChange(data.designs);
  };

  async function save(body) {
    if (editing) {
      await call(`/api/admin/designs/${editing.id}`, { method: "PUT", body });
      notify(`${body.name} saved.`);
    } else {
      await call("/api/admin/designs", { method: "POST", body });
      notify(`${body.name} added. Clients can see it now.`);
    }
    setEditing(undefined);
    await reload();
  }

  async function toggle(design) {
    setBusyId(design.id);
    try {
      await call(`/api/admin/designs/${design.id}`, { method: "PUT", body: { available: !design.available } });
      notify(design.available ? `${design.name} now shows as not available.` : `${design.name} can be booked again.`);
      await reload();
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusyId("");
    }
  }

  async function remove() {
    setBusyId(toDelete.id);
    try {
      await call(`/api/admin/designs/${toDelete.id}`, { method: "DELETE" });
      notify(`${toDelete.name} deleted.`);
      await reload();
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusyId("");
      setToDelete(null);
    }
  }

  return (
    <section aria-labelledby="designs-title" className="@container admin-card p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="designs-title" className="text-[22px]">
            Designs
          </h2>
          <p className="mt-0.5 text-[14px] text-muted">Changes show on the booking page right away.</p>
        </div>
        <Button size="sm" onClick={() => setEditing(null)}>Add design</Button>
      </div>

      {designs.length === 0 && <p className="mt-8 text-muted">No designs yet. Add your first one.</p>}

      <ul className="mt-3 divide-y divide-line">
        {designs.map((design) => (
          <li key={design.id} className="flex flex-col gap-2 py-3 @lg:flex-row @lg:items-center @lg:gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="block h-[44px] w-[64px] shrink-0 overflow-hidden rounded-lg bg-tile">
                <img src={design.image} alt="" className={`size-full object-contain ${design.available ? "" : "opacity-50 grayscale"}`} />
              </span>
              <div className="min-w-0">
                <p className="text-[16px] leading-tight font-semibold">{design.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]">
                  <span className="font-semibold">{design.price != null ? formatPrice(design.price) : "No price set"}</span>
                  {design.colors?.length > 0 ? (
                    <ColorSwatches colors={design.colors} size="sm" />
                  ) : (
                    <span className="text-muted">No color choice</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={design.available}
                aria-label={`${design.name} can be booked`}
                onClick={() => toggle(design)}
                disabled={busyId === design.id}
                className="inline-flex min-h-9 items-center gap-2.5 rounded-full px-2 text-[15px]"
              >
                <span className={`relative h-6 w-10 rounded-full transition-colors ${design.available ? "bg-ok" : "bg-[#d1d1d6]"}`}>
                  <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${design.available ? "left-[18px]" : "left-0.5"}`} />
                </span>
                <span className="w-[6.5rem] text-left text-[14px]">{design.available ? "Available" : "Not available"}</span>
              </button>
              <Button variant="quiet" size="sm" onClick={() => setEditing(design)}>
                Edit
              </Button>
              <Button variant="danger" size="sm" onClick={() => setToDelete(design)}>
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <DesignFormDialog
        open={editing !== undefined}
        design={editing ?? null}
        onClose={() => setEditing(undefined)}
        onSave={save}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name ?? "design"}?`}
        message="Clients won't see it anymore. Past bookings keep its name and picture. To hide it for a while instead, switch it to Not available."
        confirmLabel="Delete design"
        danger
        busy={Boolean(busyId)}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
      />
    </section>
  );
}
