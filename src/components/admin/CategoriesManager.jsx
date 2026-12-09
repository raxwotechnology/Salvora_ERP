import { useState } from "react";
import { api, errMsg } from "@/lib/client-api";
import { Card, PageHeader, Spinner } from "./ui";
import { Sortable } from "./Sortable";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
export function CategoriesManager({ initial }) {
  const toast = useToast();
  const [cats, setCats] = useState(initial);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");
  const [deleting, setDeleting] = useState(null);
  async function add(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const r = await api("/api/admin/categories", { body: { name } });
      setCats((c) => [...c, r.category]);
      setName("");
      toast("success", "Category added");
    } catch (err) {
      toast("error", errMsg(err));
    } finally {
      setBusy(false);
    }
  }
  async function patch(id, body) {
    const before = cats;
    try {
      const r = await api(`/api/admin/categories/${id}`, { method: "PATCH", body });
      setCats((c) => c.map((x) => (x.id === id ? r.category : x)));
      return true;
    } catch (err) {
      setCats(before);
      toast("error", errMsg(err));
      return false;
    }
  }
  async function reorder(next) {
    const before = cats;
    setCats(next);
    try {
      await api("/api/admin/categories/reorder", { method: "PATCH", body: { ids: next.map((c) => c.id) } });
    } catch (err) {
      setCats(before);
      toast("error", `Could not save the new order. ${errMsg(err)}`);
    }
  }
  async function remove() {
    if (!deleting) return;
    const target = deleting;
    try {
      await api(`/api/admin/categories/${target.id}`, { method: "DELETE" });
      setCats((c) => c.filter((x) => x.id !== target.id));
      toast("success", "Category deleted");
    } catch (err) {
      toast("error", errMsg(err));
    } finally {
      setDeleting(null);
    }
  }
  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="Group gallery items. Drag to set the order of the filter chips."
      />
      <div className="flex flex-col gap-6">
        <Card title="Add category">
          <form onSubmit={add} className="flex gap-3">
            <input
              aria-label="Category name"
              className="field"
              placeholder="e.g. Checkout"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button className="btn-admin shrink-0" disabled={busy || !name.trim()}>
              {busy ? <Spinner /> : "Add"}
            </button>
          </form>
        </Card>

        <Card title={`All categories (${cats.length})`}>
          {cats.length === 0 ? (
            <p className="text-stone-500">No categories yet.</p>
          ) : (
            <Sortable
              items={cats}
              getId={(c) => c.id}
              onReorder={reorder}
              className="flex flex-col gap-2"
              render={(c, handle) => (
                <div className="flex items-center gap-3 rounded-md border border-stone-200 bg-white p-2.5">
                  {handle}
                  {editing === c.id ? (
                    <form
                      className="flex flex-1 gap-2"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (editName.trim() && (await patch(c.id, { name: editName }))) setEditing(null);
                      }}
                    >
                      <input
                        autoFocus
                        aria-label="Category name"
                        className="field"
                        maxLength={40}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                      <button className="btn-admin">Save</button>
                      <button type="button" className="btn-admin-ghost" onClick={() => setEditing(null)}>
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
                      <label className="flex items-center gap-2 text-sm text-stone-600">
                        <input
                          type="checkbox"
                          className="h-4 w-4"
                          checked={c.isVisible}
                          onChange={(e) => patch(c.id, { isVisible: e.target.checked })}
                        />
                        Visible
                      </label>
                      <button
                        type="button"
                        className="btn-admin-ghost"
                        onClick={() => {
                          setEditing(c.id);
                          setEditName(c.name);
                        }}
                      >
                        Rename
                      </button>
                      <button type="button" className="btn-admin-danger" onClick={() => setDeleting(c)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            />
          )}
        </Card>
      </div>

      <Modal open={!!deleting} title="Delete category?" onClose={() => setDeleting(null)}>
        <p className="text-stone-600">
          “{deleting?.name}” will be removed. Categories that still contain media cannot be deleted; move that
          media first.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-admin-ghost" onClick={() => setDeleting(null)}>
            Cancel
          </button>
          <button className="btn-admin !bg-red-600 hover:!bg-red-700" onClick={remove}>
            Delete
          </button>
        </div>
      </Modal>
    </>
  );
}
