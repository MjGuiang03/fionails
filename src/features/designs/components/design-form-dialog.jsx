"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { resizeImageFile } from "@/lib/image";
import { ColorListEditor } from "./color-list-editor";

const EMPTY = { name: "", description: "", image: "", price: "", colors: [], available: true };

// Add a new design or edit one. design = null means "add".
export function DesignFormDialog({ open, design, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      design
        ? {
            name: design.name,
            description: design.description ?? "",
            image: design.image,
            price: design.price ?? "",
            colors: design.colors ?? [],
            available: design.available,
          }
        : EMPTY
    );
    setErrors({});
  }, [open, design]);

  async function pickImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const image = await resizeImageFile(file);
      setForm((prev) => ({ ...prev, image }));
      setErrors((prev) => ({ ...prev, image: undefined }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: err.message }));
    }
  }

  async function submit(event) {
    event.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = "Give the design a name.";
    if (!form.image) found.image = "Add a photo of the design.";
    if (form.price !== "" && !(Number(form.price) >= 0)) found.price = "Enter a price like 450.";
    if (form.colors.some((c) => !c.name.trim())) found.colors = "Every color needs a name.";
    else if (form.colors.length && form.colors.every((c) => c.available === false)) {
      found.colors = "Keep at least one color available, or turn off the whole design.";
    }
    if (Object.keys(found).length) return setErrors(found);

    setSaving(true);
    try {
      // Only send the image when it changed, so edits don't re-upload it.
      const body = { ...form, price: form.price === "" ? null : Number(form.price) };
      if (design && form.image === design.image) delete body.image;
      await onSave(body);
    } catch (err) {
      setErrors(err.fields && Object.keys(err.fields).length ? err.fields : { form: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={design ? `Edit ${design.name}` : "Add a design"}
      description="Changes show on the booking page right away."
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[15px] text-[#b3261e]" aria-live="polite">{errors.form}</p>
          <div className="flex gap-3">
            <Button variant="quiet" onClick={onClose}>
              Close
            </Button>
            <Button type="submit" form="design-form" disabled={saving}>
              {saving ? "Saving…" : design ? "Save changes" : "Add design"}
            </Button>
          </div>
        </div>
      }
    >
      <form id="design-form" onSubmit={submit} noValidate className="space-y-6 pt-4">
        <div>
          <p className="mb-2 font-semibold">Photo</p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="block aspect-[3/2] w-48 overflow-hidden rounded-2xl bg-tile">
              {form.image ? (
                <img src={form.image} alt="Preview of the design photo" className="size-full object-contain" />
              ) : (
                <span className="grid size-full place-items-center text-[14px] text-muted">No photo yet</span>
              )}
            </span>
            <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-tile px-5 font-medium hover:bg-[#e8e8ed] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-rose">
              {form.image ? "Change photo" : "Choose photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pickImage} className="sr-only" />
            </label>
          </div>
          {errors.image && <p className="mt-2 text-[15px] text-[#b3261e]">{errors.image}</p>}
        </div>

        <Field
          label="Name"
          value={form.name}
          maxLength={60}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          error={errors.name}
        />
        <Field
          label="One line about it"
          hint="Shown under the name on the booking page."
          multiline
          rows={2}
          maxLength={160}
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          error={errors.description}
        />
        <Field
          label="Price"
          hint="In pesos. Leave empty to hide the price."
          type="number"
          inputMode="decimal"
          min="0"
          step="1"
          placeholder="450"
          value={form.price}
          onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
          error={errors.price}
          className="max-w-[12rem]"
        />
        <ColorListEditor
          colors={form.colors}
          onChange={(colors) => {
            setForm((prev) => ({ ...prev, colors }));
            setErrors((prev) => ({ ...prev, colors: undefined }));
          }}
          error={errors.colors}
        />
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) => setForm((prev) => ({ ...prev, available: e.target.checked }))}
            className="size-5 accent-rose"
          />
          <span>Clients can book this design</span>
        </label>
      </form>
    </Dialog>
  );
}
