"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { ApiError, api } from "@/lib/api-client";
import { PASSWORD_MIN } from "@/lib/password-rules";
import { SettingsForm } from "@/features/settings/components/settings-form";
import { useNotify } from "./admin-shell";

const EMPTY_PASSWORDS = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Change the admin password. Other devices are logged out; this one stays logged in.
function ChangePassword({ notify }) {
  const [form, setForm] = useState(EMPTY_PASSWORDS);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  const set = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  async function submit(event) {
    event.preventDefault();
    setFormError("");
    const found = {};
    if (!form.currentPassword) found.currentPassword = "Enter your current password.";
    if (form.newPassword.length < PASSWORD_MIN) found.newPassword = `Use at least ${PASSWORD_MIN} characters.`;
    if (form.confirmPassword !== form.newPassword) found.confirmPassword = "This does not match the new password.";
    if (Object.keys(found).length) return setErrors(found);

    setBusy(true);
    try {
      await api("/api/admin/password", {
        method: "POST",
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      setForm(EMPTY_PASSWORDS);
      notify("Password changed. Other devices were logged out.");
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else setFormError(err.message || "Could not change the password. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="password-title" className="admin-card mt-3 p-4 sm:mt-4 sm:p-6">
      <h2 id="password-title" className="text-[22px]">
        Password
      </h2>
      <p className="mt-1 text-[15px] text-muted">
        At least {PASSWORD_MIN} characters, with some letters. Other devices are logged out after a change.
      </p>
      <form onSubmit={submit} noValidate className="mt-4 grid max-w-md gap-3">
        <Field compact label="Current password" type="password" autoComplete="current-password" value={form.currentPassword} onChange={set("currentPassword")} error={errors.currentPassword} />
        <Field compact label="New password" type="password" autoComplete="new-password" maxLength={128} value={form.newPassword} onChange={set("newPassword")} error={errors.newPassword} />
        <Field compact label="New password again" type="password" autoComplete="new-password" maxLength={128} value={form.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? "Saving…" : "Change password"}
          </Button>
          {formError && (
            <p role="alert" className="text-[14px] text-[#b3261e]">
              {formError}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

// Ends the admin login on every phone and computer, this one included.
function LogoutEverywhere({ notify }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function logoutAll() {
    setBusy(true);
    try {
      await api("/api/auth/logout?all=1", { method: "POST" });
      router.replace("/admin/login");
    } catch {
      notify("Could not log out the other devices. Try again.");
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <section aria-labelledby="sessions-title" className="admin-card mt-3 p-4 sm:mt-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="sessions-title" className="text-[22px]">
            Logged-in devices
          </h2>
          <p className="mt-1 text-[15px] text-muted">
            Lost a phone or used a shared computer? Log out everywhere, then log in again here.
          </p>
        </div>
        <Button variant="danger" size="sm" className="shrink-0" onClick={() => setConfirming(true)}>
          Log out on all devices
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        title="Log out on all devices?"
        message="Every phone and computer logged in to the admin, this one too, will need the email and password again."
        confirmLabel="Log out everywhere"
        danger
        busy={busy}
        onConfirm={logoutAll}
        onClose={() => !busy && setConfirming(false)}
      />
    </section>
  );
}

export function AdminSettings({ initialSettings }) {
  const notify = useNotify();
  const [settings, setSettings] = useState(initialSettings);

  return (
    <main className="mx-auto max-w-[1280px] px-3 py-3 sm:px-5 sm:py-5">
      <SettingsForm settings={settings} onSettingsChange={setSettings} notify={notify} />
      <ChangePassword notify={notify} />
      <LogoutEverywhere notify={notify} />
    </main>
  );
}
