import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api, errMsg } from "@/lib/client-api";
import { formatBytes, optimizeImage, parseVideoUrl } from "@/lib/media-utils";
import { Card, Field, PageHeader, Spinner, StatusBadge } from "./ui";
import { Sortable } from "./Sortable";
import { Modal } from "./Modal";
import { useToast } from "./Toast";
import { checkFile, uploadFile } from "./upload";
function thumb(m) {
  const src = m.thumbnailUrl || (m.type === "image" ? m.url : "");
  return src ? optimizeImage(src, 480) : "";
}
export function MediaManager({ initialMedia, categories }) {
  const toast = useToast();
  const [media, setMedia] = useState(initialMedia);
  const [filter, setFilter] = useState("all");
  const [jobs, setJobs] = useState([]);
  const [drag, setDrag] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [showVideo, setShowVideo] = useState(false);
  const fileRef = useRef(null);
  const jobId = useRef(0);
  const visible = useMemo(
    () => (filter === "all" ? media : media.filter((m) => m.status === filter)),
    [media, filter],
  );
  const counts = useMemo(
    () => ({
      all: media.length,
      published: media.filter((m) => m.status === "published").length,
      draft: media.filter((m) => m.status === "draft").length,
      hidden: media.filter((m) => m.status === "hidden").length,
    }),
    [media],
  );
  const upsert = useCallback((m) => {
    setMedia((list) => {
      const base = m.isFeatured ? list.map((x) => (x.id === m.id ? x : { ...x, isFeatured: false })) : list;
      return base.some((x) => x.id === m.id) ? base.map((x) => (x.id === m.id ? m : x)) : [...base, m];
    });
  }, []);
  async function handleFiles(files) {
    for (const file of Array.from(files)) {
      const check = checkFile(file);
      if ("error" in check) {
        toast("error", check.error);
        continue;
      }
      const id = ++jobId.current;
      setJobs((j) => [...j, { id, name: file.name, pct: 0 }]);
      const patchJob = (p) => setJobs((j) => j.map((x) => (x.id === id ? { ...x, ...p } : x)));
      try {
        const title =
          file.name
            .replace(/.[^.]+$/, "")
            .replace(/[-_]+/g, " ")
            .trim()
            .slice(0, 120) || "Untitled";
        const media = await uploadFile(file, title, (pct) => patchJob({ pct }));
        upsert(media);
        patchJob({ pct: 100 });
        patchJob({ done: true });
        toast("success", `${file.name} uploaded as a draft`);
        setTimeout(() => setJobs((j) => j.filter((x) => x.id !== id)), 1800);
      } catch (err) {
        patchJob({ error: errMsg(err) });
        toast("error", `${file.name}: ${errMsg(err)}`);
      }
    }
  }
  async function reorder(next) {
    const before = media;
    setMedia(next);
    try {
      await api("/api/admin/media/reorder", { method: "PATCH", body: { ids: next.map((m) => m.id) } });
    } catch (err) {
      setMedia(before);
      toast("error", `Could not save the new order. ${errMsg(err)}`);
    }
  }
  async function quick(m, body, okMsg) {
    try {
      const r = await api(`/api/admin/media/${m.id}`, { method: "PATCH", body });
      upsert(r.media);
      toast("success", okMsg);
      return true;
    } catch (err) {
      toast("error", errMsg(err));
      return false;
    }
  }
  async function remove() {
    if (!deleting) return;
    const target = deleting;
    try {
      const r = await api(`/api/admin/media/${target.id}`, { method: "DELETE" });
      setMedia((l) => l.filter((x) => x.id !== target.id));
      toast(
        r.cleanupFailed ? "error" : "success",
        r.cleanupFailed
          ? "Removed from the site, but the file could not be deleted from the server. Check the activity log."
          : "Deleted",
      );
    } catch (err) {
      toast("error", errMsg(err));
    } finally {
      setDeleting(null);
    }
  }
  const tabs = [
    { id: "all", label: "All" },
    { id: "published", label: "Published" },
    { id: "draft", label: "Drafts" },
    { id: "hidden", label: "Hidden" },
  ];
  return (
    <>
      <PageHeader
        title="Media"
        subtitle="Upload screenshots and videos, then publish them to the gallery."
        action={
          <button className="btn-admin-ghost" onClick={() => setShowVideo(true)}>
            Add YouTube / Vimeo link
          </button>
        }
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
        }}
        className={`mb-6 flex flex-col items-center gap-3 rounded-lg border-2 border-dashed p-8 text-center transition-colors ${drag ? "border-brand bg-brand/10" : "border-stone-300 bg-white"}`}
      >
        <p className="font-medium">Drag files here, or</p>
        <button type="button" className="btn-admin" onClick={() => fileRef.current?.click()}>
          Choose files
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,image/jpeg,image/png,image/webp,video/mp4,video/webm"
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <p className="text-sm text-stone-500">JPG, PNG, WebP up to 10 MB · MP4, WebM up to 100 MB</p>
      </div>

      <AnimatePresence>
        {jobs.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 flex flex-col gap-2 overflow-hidden"
            aria-label="Uploads"
          >
            {jobs.map((j) => (
              <motion.li
                key={j.id}
                layout
                exit={{ opacity: 0 }}
                className="rounded-md border border-stone-200 bg-white p-3"
              >
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{j.name}</span>
                  {j.error ? (
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => setJobs((x) => x.filter((y) => y.id !== j.id))}
                    >
                      Dismiss
                    </button>
                  ) : (
                    <span className="text-stone-500">
                      {j.done ? "Done" : j.pct >= 100 ? "Processing…" : `${j.pct}%`}
                    </span>
                  )}
                </div>
                {j.error ? (
                  <p role="alert" className="text-sm text-red-600">
                    {j.error}
                  </p>
                ) : (
                  <div
                    className="h-2 overflow-hidden rounded-full bg-stone-100"
                    role="progressbar"
                    aria-valuenow={j.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <motion.div
                      className={`h-full ${j.done ? "bg-emerald-500" : "bg-brand"}`}
                      animate={{ width: `${j.pct}%` }}
                      transition={{ ease: "easeOut" }}
                    />
                  </div>
                )}
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <div role="tablist" aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => setFilter(t.id)}
            className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${filter === t.id ? "border-brand bg-brand text-white" : "border-stone-300 bg-white hover:bg-stone-50"}`}
          >
            {t.label}{" "}
            <span className={filter === t.id ? "text-white/80" : "text-stone-500"}>{counts[t.id]}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-stone-500">
            {media.length === 0
              ? "No media yet. Upload your first screenshot above."
              : "Nothing in this view."}
          </p>
        </Card>
      ) : (
        <>
          {filter !== "all" && <p className="mb-3 text-sm text-stone-500">Switch to “All” to reorder.</p>}
          <Sortable
            items={visible}
            getId={(m) => m.id}
            layout="grid"
            onReorder={(next) => {
              if (filter === "all") reorder(next);
            }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            render={(m, handle) => {
              const src = thumb(m);
              return (
                <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
                  <div className="relative aspect-[4/3] bg-stone-100">
                    {src ? (
                      <img
                        src={src}
                        alt={m.altText || m.title}
                        className="h-full w-full object-cover object-top"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-stone-400">
                        No preview
                      </div>
                    )}
                    {m.type === "video" && (
                      <span className="absolute left-2 top-2 rounded-full bg-stone-900/80 px-2.5 py-0.5 text-xs font-semibold text-white">
                        Video
                      </span>
                    )}
                    {m.isFeatured && (
                      <span className="absolute right-2 top-2 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-semibold text-stone-900">
                        ★ Featured
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{m.title}</p>
                        <p className="truncate text-xs text-stone-500">
                          {m.categoryName || "Uncategorised"}
                          {m.bytes ? ` · ${formatBytes(m.bytes)}` : ""}
                        </p>
                      </div>
                      {filter === "all" && handle}
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={m.status} />
                      {m.type === "image" && !m.altText && (
                        <span className="text-xs font-medium text-red-600">Needs alt text</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {m.status === "published" ? (
                        <button
                          className="btn-admin-ghost !min-h-[36px] !px-3 !text-sm"
                          onClick={() => quick(m, { status: "hidden" }, "Hidden from the site")}
                        >
                          Hide
                        </button>
                      ) : (
                        <button
                          className="btn-admin !min-h-[36px] !px-3 !text-sm"
                          onClick={() =>
                            m.type === "image" && !m.altText
                              ? setEditing(m)
                              : quick(m, { status: "published" }, "Published")
                          }
                        >
                          Publish
                        </button>
                      )}
                      <button
                        className="btn-admin-ghost !min-h-[36px] !px-3 !text-sm"
                        onClick={() => setEditing(m)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-admin-danger !min-h-[36px] !px-3 !text-sm"
                        onClick={() => setDeleting(m)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            }}
          />
        </>
      )}

      <EditDrawer
        media={editing}
        categories={categories}
        onClose={() => setEditing(null)}
        onSaved={(m) => {
          upsert(m);
          setEditing(null);
          toast("success", "Saved");
        }}
      />
      <VideoModal
        open={showVideo}
        categories={categories}
        onClose={() => setShowVideo(false)}
        onAdded={(m) => {
          upsert(m);
          setShowVideo(false);
          toast("success", "Video added as a draft");
        }}
      />

      <Modal open={!!deleting} title="Delete this item?" onClose={() => setDeleting(null)}>
        <p className="text-stone-600">
          “{deleting?.title}” will be removed from the site
          {deleting?.source === "local" ? " and its file deleted from the server" : ""}. This cannot be
          undone.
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
function CategorySelect({ value, onChange, categories }) {
  return (
    <select id="cat" className="field" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Uncategorised</option>
      {categories.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
function EditDrawer({ media, categories, onClose, onSaved }) {
  return (
    <Modal open={!!media} title="Edit media" variant="drawer" onClose={onClose}>
      {media && (
        <EditForm key={media.id} media={media} categories={categories} onSaved={onSaved} onClose={onClose} />
      )}
    </Modal>
  );
}
function EditForm({ media, categories, onSaved, onClose }) {
  const [f, setF] = useState({
    title: media.title,
    caption: media.caption,
    altText: media.altText,
    categoryId: media.categoryId ?? "",
    status: media.status,
    isFeatured: media.isFeatured,
    thumbnailUrl: "",
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const needsAlt = media.type === "image" && f.status === "published" && !f.altText.trim();
  const src = thumb(media);
  async function save(e) {
    e.preventDefault();
    if (needsAlt) return setErr("Add alt text before publishing this image");
    setBusy(true);
    setErr("");
    try {
      const body = {
        title: f.title,
        caption: f.caption,
        categoryId: f.categoryId || null,
        status: f.status,
        isFeatured: f.isFeatured,
      };
      if (media.type === "image") body.altText = f.altText;
      if (media.type === "video" && f.thumbnailUrl.trim()) body.thumbnailUrl = f.thumbnailUrl.trim();
      const r = await api(`/api/admin/media/${media.id}`, { method: "PATCH", body });
      onSaved(r.media);
    } catch (e2) {
      setErr(errMsg(e2));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      {src && (
        <img
          src={src}
          alt=""
          className="aspect-[16/10] w-full rounded-md border border-stone-200 object-cover object-top"
        />
      )}
      <Field label="Title" htmlFor="mt">
        <input
          id="mt"
          required
          className="field"
          maxLength={120}
          value={f.title}
          onChange={(e) => setF({ ...f, title: e.target.value })}
        />
      </Field>
      {media.type === "image" && (
        <Field
          label="Alt text"
          htmlFor="ma"
          hint="Describe the image for screen readers. Required to publish."
          error={needsAlt ? "Required to publish" : undefined}
        >
          <input
            id="ma"
            className="field"
            maxLength={240}
            value={f.altText}
            onChange={(e) => setF({ ...f, altText: e.target.value })}
          />
        </Field>
      )}
      <Field label="Caption" htmlFor="mc">
        <textarea
          id="mc"
          rows={2}
          className="field"
          maxLength={240}
          value={f.caption}
          onChange={(e) => setF({ ...f, caption: e.target.value })}
        />
      </Field>
      <Field label="Category" htmlFor="cat">
        <CategorySelect
          value={f.categoryId}
          onChange={(v) => setF({ ...f, categoryId: v })}
          categories={categories}
        />
      </Field>
      <Field label="Status" htmlFor="ms">
        <select
          id="ms"
          className="field"
          value={f.status}
          onChange={(e) => setF({ ...f, status: e.target.value })}
        >
          <option value="draft">Draft (not visible)</option>
          <option value="published">Published</option>
          <option value="hidden">Hidden</option>
        </select>
      </Field>
      {media.type === "video" && media.source !== "local" && (
        <Field label="Custom thumbnail URL (optional)" htmlFor="mth">
          <input
            id="mth"
            className="field"
            placeholder="https://…"
            value={f.thumbnailUrl}
            onChange={(e) => setF({ ...f, thumbnailUrl: e.target.value })}
          />
        </Field>
      )}
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          className="h-4 w-4"
          checked={f.isFeatured}
          onChange={(e) => setF({ ...f, isFeatured: e.target.checked })}
        />
        Feature in the hero section (only one item at a time)
      </label>
      {err && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {err}
        </p>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" className="btn-admin-ghost" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-admin" disabled={busy}>
          {busy ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Save"
          )}
        </button>
      </div>
    </form>
  );
}
function VideoModal({ open, categories, onClose, onAdded }) {
  return (
    <Modal open={open} title="Add a video link" onClose={onClose}>
      {open && <VideoForm categories={categories} onAdded={onAdded} onClose={onClose} />}
    </Modal>
  );
}
function VideoForm({ categories, onAdded, onClose }) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const parsed = url.trim() ? parseVideoUrl(url) : null;
  const urlError = url.trim() && !parsed ? "Only YouTube and Vimeo links are supported" : undefined;
  async function submit(e) {
    e.preventDefault();
    if (!parsed) return setErr("Enter a valid YouTube or Vimeo link");
    setBusy(true);
    setErr("");
    try {
      const r = await api("/api/admin/media", {
        body: { kind: "external", url: url.trim(), title, categoryId: categoryId || null, status: "draft" },
      });
      onAdded(r.media);
    } catch (e2) {
      setErr(errMsg(e2));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Video link" htmlFor="vu" error={urlError} hint="YouTube or Vimeo">
        <input
          id="vu"
          required
          className="field"
          placeholder="https://www.youtube.com/watch?v=…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </Field>
      {parsed && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          Recognised {parsed.source === "youtube" ? "YouTube" : "Vimeo"} video
        </p>
      )}
      <Field label="Title" htmlFor="vt">
        <input
          id="vt"
          required
          className="field"
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field label="Category" htmlFor="cat">
        <CategorySelect value={categoryId} onChange={setCategoryId} categories={categories} />
      </Field>
      {err && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {err}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn-admin-ghost" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-admin" disabled={busy || !parsed}>
          {busy ? (
            <>
              <Spinner /> Adding…
            </>
          ) : (
            "Add video"
          )}
        </button>
      </div>
    </form>
  );
}
