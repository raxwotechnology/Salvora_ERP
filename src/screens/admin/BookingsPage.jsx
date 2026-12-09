import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/client-api";
import { Card, PageHeader, Spinner } from "@/components/admin/ui";

const STATUSES = ["pending", "confirmed", "completed", "cancelled"];
const STATUS_TONE = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  completed: "bg-sky-100 text-sky-900",
  cancelled: "bg-stone-200 text-stone-700",
};

const EMPTY_FORM = {
  name: "",
  shop: "",
  phone: "",
  email: "",
  service: "",
  plan: "",
  preferredDate: "",
  preferredTime: "",
  message: "",
  status: "pending",
  notes: "",
};

const box = "field mt-1";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await api("/api/admin/bookings");
      setBookings(data.bookings ?? []);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createBooking(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { booking } = await api("/api/admin/bookings", { method: "POST", body: form });
      setBookings((prev) => [booking, ...prev]);
      setForm(EMPTY_FORM);
      setNotice("Booking created.");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { id, createdAt, updatedAt, ...payload } = editing;
      const { booking } = await api(`/api/admin/bookings/${id}`, { method: "PATCH", body: payload });
      setBookings((prev) => prev.map((b) => (b.id === id ? booking : b)));
      setEditing(null);
      setNotice("Booking updated.");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function quickStatus(b, status) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { booking } = await api(`/api/admin/bookings/${b.id}`, { method: "PATCH", body: { status } });
      setBookings((prev) => prev.map((x) => (x.id === b.id ? booking : x)));
      setNotice(`Marked as ${status}.`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeBooking(b) {
    if (!window.confirm(`Delete booking for ${b.name} (${b.shop})?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api(`/api/admin/bookings/${b.id}`, { method: "DELETE" });
      setBookings((prev) => prev.filter((x) => x.id !== b.id));
      if (editing?.id === b.id) setEditing(null);
      setNotice("Booking deleted.");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Demo bookings & appointments"
        subtitle="View requests submitted from the homepage Book a free demo form, or add and update appointments."
      />

      {notice && <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-900">{notice}</p>}
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700">{error}</p>}

      <div className="mb-6">
        <Card title="Add booking / appointment">
          <form onSubmit={createBooking} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Customer name *
              <input required maxLength={80} className={box} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Salon name *
              <input required maxLength={80} className={box} value={form.shop} onChange={(e) => setForm({ ...form, shop: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Phone *
              <input required maxLength={24} className={box} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Email
              <input type="email" maxLength={120} className={box} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Service
              <input maxLength={80} placeholder="e.g. Hair styling" className={box} value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Salon setup / plan
              <input maxLength={80} placeholder="e.g. Single location" className={box} value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Preferred date
              <input type="date" className={box} value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Preferred time
              <input type="time" className={box} value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })} />
            </label>
            <label className="text-sm font-semibold">
              Status
              <select className={box} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Admin notes
              <input maxLength={500} className={box} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              Message
              <textarea rows={2} maxLength={1000} className={box} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <div className="sm:col-span-2">
              <button disabled={busy} className="btn-admin">{busy ? "Saving…" : "Create booking"}</button>
            </div>
          </form>
        </Card>
      </div>

      <Card title={`Saved bookings (${bookings.length})`}>
        {loading ? (
          <Spinner />
        ) : bookings.length === 0 ? (
          <p className="text-sm text-stone-500">No demo bookings or appointments yet.</p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {bookings.map((b) => (
              <li key={b.id} className="py-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-stone-900">
                      {b.name} <span className="font-normal text-stone-500">— {b.shop}</span>
                    </p>
                    <p className="mt-0.5 text-stone-600">
                      {b.phone}{b.email ? ` · ${b.email}` : ""}{b.service ? ` · ${b.service}` : ""}{b.plan ? ` · ${b.plan}` : ""}
                    </p>
                    {(b.preferredDate || b.preferredTime) && (
                      <p className="mt-0.5 text-xs text-stone-500">
                        Preferred: {[b.preferredDate, b.preferredTime].filter(Boolean).join(" at ")}
                      </p>
                    )}
                    {b.message && <p className="mt-1 text-stone-700">{b.message}</p>}
                    {b.notes && <p className="mt-1 text-xs font-medium text-forest-800">Notes: {b.notes}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_TONE[b.status] ?? "bg-stone-100 text-stone-700"}`}>
                      {b.status}
                    </span>
                    <select
                      aria-label={`Change status for ${b.name}`}
                      disabled={busy}
                      value={b.status}
                      onChange={(e) => quickStatus(b, e.target.value)}
                      className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button type="button" disabled={busy} onClick={() => setEditing({ ...b })} className="font-semibold text-stone-700 hover:underline">
                      Edit
                    </button>
                    <button type="button" disabled={busy} onClick={() => removeBooking(b)} className="font-semibold text-red-700 hover:underline">
                      Delete
                    </button>
                  </div>
                </div>

                {editing?.id === b.id && (
                  <form onSubmit={saveEdit} className="mt-4 grid gap-3 rounded-lg border border-stone-200 bg-stone-50 p-4 sm:grid-cols-2">
                    <label className="text-sm font-semibold">
                      Customer name *
                      <input required maxLength={80} className={box} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Salon name *
                      <input required maxLength={80} className={box} value={editing.shop} onChange={(e) => setEditing({ ...editing, shop: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Phone *
                      <input required maxLength={24} className={box} value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Email
                      <input type="email" maxLength={120} className={box} value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Service
                      <input maxLength={80} className={box} value={editing.service} onChange={(e) => setEditing({ ...editing, service: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Salon setup / plan
                      <input maxLength={80} className={box} value={editing.plan} onChange={(e) => setEditing({ ...editing, plan: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Preferred date
                      <input type="date" className={box} value={editing.preferredDate} onChange={(e) => setEditing({ ...editing, preferredDate: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Preferred time
                      <input type="time" className={box} value={editing.preferredTime} onChange={(e) => setEditing({ ...editing, preferredTime: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold">
                      Status
                      <select className={box} value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-semibold">
                      Admin notes
                      <input maxLength={500} className={box} value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
                    </label>
                    <label className="text-sm font-semibold sm:col-span-2">
                      Message
                      <textarea rows={2} maxLength={1000} className={box} value={editing.message} onChange={(e) => setEditing({ ...editing, message: e.target.value })} />
                    </label>
                    <div className="flex gap-2 sm:col-span-2">
                      <button disabled={busy} className="btn-admin">{busy ? "Saving…" : "Save changes"}</button>
                      <button type="button" disabled={busy} className="btn-admin-ghost" onClick={() => setEditing(null)}>Cancel</button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
