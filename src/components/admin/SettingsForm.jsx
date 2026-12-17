import { useState } from "react";
import { api, errMsg } from "@/lib/client-api";
import { Card, Field, PageHeader, Spinner } from "./ui";
import { useToast } from "./Toast";
function PasswordCard() {
  const toast = useToast();
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [showCur, setShowCur] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (next.length < 12) return setErr("New password must be at least 12 characters");
    setBusy(true);
    try {
      await api("/api/admin/password", { body: { currentPassword: cur, newPassword: next } });
      toast("success", "Password changed. Other sessions were signed out.");
      setCur("");
      setNext("");
    } catch (e2) {
      setErr(errMsg(e2));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card title="Change password">
      <form onSubmit={submit} className="flex max-w-[420px] flex-col gap-4">
        <Field label="Current password" htmlFor="cur">
          <div className="relative">
            <input
              id="cur"
              type={showCur ? "text" : "password"}
              autoComplete="current-password"
              className="field pr-11"
              value={cur}
              onChange={(e) => setCur(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowCur((v) => !v)}
              aria-label={showCur ? "Hide current password" : "Show current password"}
              aria-pressed={showCur}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              {showCur ? (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.89 1 12c.74-2.1 2-3.95 3.63-5.36" />
                  <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 8a11.83 11.83 0 0 1-2.16 3.19" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </Field>
        <Field label="New password" htmlFor="new" hint="At least 12 characters." error={err}>
          <div className="relative">
            <input
              id="new"
              type={showNext ? "text" : "password"}
              autoComplete="new-password"
              className="field pr-11"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowNext((v) => !v)}
              aria-label={showNext ? "Hide new password" : "Show new password"}
              aria-pressed={showNext}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              {showNext ? (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.89 1 12c.74-2.1 2-3.95 3.63-5.36" />
                  <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 8a11.83 11.83 0 0 1-2.16 3.19" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </Field>
        <button className="btn-admin self-start" disabled={busy}>
          {busy ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Change password"
          )}
        </button>
      </form>
    </Card>
  );
}
export function SettingsForm({ initial }) {
  const toast = useToast();
  const [s, setS] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k, v) => setS((p) => ({ ...p, [k]: v }));
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const r = await api("/api/admin/settings", { method: "PATCH", body: s });
      setS(r.settings);
      toast("success", "Settings saved");
    } catch (e2) {
      setErr(errMsg(e2));
      toast("error", errMsg(e2));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader title="Settings" subtitle="Contact details, social links and SEO." />
      <div className="flex flex-col gap-6">
        <form onSubmit={save} className="flex flex-col gap-6">
          <Card title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" htmlFor="own">
                <input
                  id="own"
                  className="field"
                  maxLength={80}
                  value={s.ownerName}
                  onChange={(e) => set("ownerName", e.target.value)}
                />
              </Field>
              <Field label="Contact email" htmlFor="em">
                <input
                  id="em"
                  type="email"
                  className="field"
                  value={s.contactEmail}
                  onChange={(e) => set("contactEmail", e.target.value)}
                />
              </Field>
            </div>
          </Card>

          <Card
            title="Social links"
            action={
              s.socialLinks.length < 8 && (
                <button
                  type="button"
                  className="btn-admin-ghost"
                  onClick={() => set("socialLinks", [...s.socialLinks, { label: "", url: "https://" }])}
                >
                  Add link
                </button>
              )
            }
          >
            {s.socialLinks.length === 0 && <p className="text-stone-500">No links yet.</p>}
            <ul className="flex flex-col gap-3">
              {s.socialLinks.map((l, i) => (
                <li key={i} className="grid gap-2 sm:grid-cols-[160px_1fr_auto]">
                  <input
                    aria-label="Label"
                    placeholder="GitHub"
                    className="field"
                    maxLength={40}
                    value={l.label}
                    onChange={(e) =>
                      set(
                        "socialLinks",
                        s.socialLinks.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                      )
                    }
                  />
                  <input
                    aria-label="URL"
                    placeholder="https://…"
                    className="field"
                    value={l.url}
                    onChange={(e) =>
                      set(
                        "socialLinks",
                        s.socialLinks.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="btn-admin-danger"
                    onClick={() =>
                      set(
                        "socialLinks",
                        s.socialLinks.filter((_, j) => j !== i),
                      )
                    }
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="SEO">
            <div className="flex flex-col gap-4">
              <Field label="Page title" htmlFor="st" hint={`${s.seoTitle.length}/70`}>
                <input
                  id="st"
                  className="field"
                  maxLength={70}
                  value={s.seoTitle}
                  onChange={(e) => set("seoTitle", e.target.value)}
                />
              </Field>
              <Field label="Description" htmlFor="sd" hint={`${s.seoDescription.length}/180`}>
                <textarea
                  id="sd"
                  rows={3}
                  className="field"
                  maxLength={180}
                  value={s.seoDescription}
                  onChange={(e) => set("seoDescription", e.target.value)}
                />
              </Field>
              <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
                <p className="truncate text-[17px] text-brand-dark">{s.seoTitle || "Page title"}</p>
                <p className="text-sm text-stone-600">{s.seoDescription || "Description preview"}</p>
              </div>
            </div>
          </Card>

          {err && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {err}
            </p>
          )}
          <button className="btn-admin self-start" disabled={busy}>
            {busy ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              "Save settings"
            )}
          </button>
        </form>
        <PasswordCard />
      </div>
    </>
  );
}
