import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, errMsg } from '@/lib/client-api';
import { optimizeImage } from '@/lib/media-utils';
import { BRAND, ROLES } from './portfolioData';

export function cloudinaryUrl(url, width) {
  if (typeof url !== 'string') return '';
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'res.cloudinary.com' || !parsed.pathname.includes('/upload/')) {
      return '';
    }
  } catch {
    return '';
  }
  return width ? optimizeImage(url, width) : url;
}

// Content the admin added from this page lives in the database.
const Ctx = createContext({ items: [], content: {}, loaded: false, reload: () => {} });
export const usePortfolio = () => useContext(Ctx);

export function PortfolioProvider({ children, admin = false }) {
  const [items, setItems] = useState([]);
  const [content, setContent] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [imageStorage, setImageStorage] = useState("");

  const reload = useCallback(() => {
    setLoadError("");
    return api(admin ? '/api/admin/portfolio' : '/api/portfolio')
      .then((d) => { setItems(d.items ?? []); setContent(d.content ?? {}); setImageStorage(d.imageStorage ?? ""); })
      .catch((error) => setLoadError(errMsg(error)))
      .finally(() => setLoaded(true));
  }, [admin]);

  useEffect(() => {
    reload();
  }, [reload]);

  return <Ctx.Provider value={{ items, content, loaded, loadError, imageStorage, reload }}>{children}</Ctx.Provider>;
}

export const useKind = (kind) => usePortfolio().items.filter((i) => i.kind === kind);
/** Admin-edited version of a section, or the built-in default when none was saved. */
export const useSection = (name, fallback) => usePortfolio().content[name] ?? fallback;
export function useBrand() {
  const { content, items } = usePortfolio();
  const logo = items.find((item) => item.kind === 'logo');
  return { ...BRAND, ...content.brand, icon: cloudinaryUrl(logo?.imageUrl) };
}
/** Image sources for one screenshot from saved Cloudinary records only. */
export function useShotSrcs(shot, device) {
  const up = usePortfolio().items.find((i) => i.kind === 'screen' && i.title === shot && i.device === device);
  const url = cloudinaryUrl(up?.imageUrl);
  return url ? [url] : [];
}

const HERO_SCREENS = [['hero-dashboard', 'Hero — admin dashboard'], ['hero-customer', 'Hero — customer booking']];

const FILE = ['file', 'Image (JPG, PNG or WebP, max 2 MB)', 'file'];
export const KINDS = {
  logo: { title: 'Site logo', fields: [['name', 'Logo name'], FILE] },
  client: { title: 'Client logos', fields: [['name', 'Client name'], FILE] },
  gallery: {
    title: 'Gallery photos',
    fields: [['title', 'Caption'], ['galleryType', 'Type', 'select', [['system', 'System screenshot'], ['shop', 'Used in a salon']]], FILE],
  },
  testimonial: {
    title: 'Testimonials',
    fields: [['name', 'Customer name'], ['shop', 'Salon'], ['rating', 'Rating', 'select', [5, 4, 3, 2, 1].map((n) => [n, `${n} stars`])], ['text', 'What they said', 'textarea']],
  },
  video: {
    title: 'Feature videos',
    fields: [['title', 'Video title'], ['youtube', 'YouTube link'], ['steps', 'Steps shown beside the video (one per line, optional)', 'textarea']],
  },
  screen: {
    title: 'Screenshots',
    fields: [['title', 'Screen', 'select', HERO_SCREENS], ['device', 'Device', 'select', [['pc', 'PC'], ['tab', 'Tablet'], ['mobile', 'Mobile']]], FILE],
  },
  voice: { title: 'Customer voice videos', fields: [['name', 'Customer name'], ['shop', 'Salon'], ['youtube', 'YouTube link']] },
};

const box = 'field mt-1';

export function Manager({ kind, onClose, inline = false }) {
  const { reload, content, imageStorage } = usePortfolio();
  const list = useKind(kind);
  const cfg = KINDS[kind];
  const shots = new Map([
    ...HERO_SCREENS,
    ...(content.roles ?? ROLES).flatMap((role) =>
      role.modules.map((module) => [module.shot, `${role.name} — ${module.title}`]),
    ),
  ]);
  const shotOptions = [...shots];
  const fields = kind === 'screen'
    ? [['title', 'Screen', 'select', shotOptions], ...cfg.fields.slice(1)]
    : cfg.fields;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [selectedShot, setSelectedShot] = useState(shotOptions[0]?.[0] ?? 'hero-dashboard');
  const [selectedDevice, setSelectedDevice] = useState('pc');
  const [editing, setEditing] = useState(null);
  const [editPreview, setEditPreview] = useState('');
  const createFileRef = useRef(null);
  const editFileRef = useRef(null);
  const isImage = fields.some(([, , type]) => type === 'file');
  const cloudinaryReady = imageStorage === 'cloudinary';

  const currentSlotItem = kind === 'logo'
    ? list[0] ?? null
    : kind === 'screen'
      ? list.find((item) => item.title === selectedShot && item.device === selectedDevice) ?? null
      : null;
  const currentSlotUrl = cloudinaryUrl(currentSlotItem?.imageUrl);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!editing?.file) {
      setEditPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(editing.file);
    setEditPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [editing?.file]);

  useEffect(() => {
    if (inline) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, inline]);

  function clearCreateFile() {
    setFile(null);
    if (createFileRef.current) createFileRef.current.value = '';
  }

  function startEdit(item, label) {
    setError('');
    setNotice('');
    setEditing({ id: item.id, label, initialLabel: label, file: null });
  }

  function cancelEdit() {
    setEditing(null);
    if (editFileRef.current) editFileRef.current.value = '';
  }

  async function add(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const body = new FormData(form);
      body.set('kind', kind);
      const res = await fetch('/api/admin/portfolio', { method: 'POST', body, credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Could not save');
      form.reset();
      if (kind === 'screen') {
        setSelectedShot(shotOptions[0]?.[0] ?? 'hero-dashboard');
        setSelectedDevice('pc');
      }
      clearCreateFile();
      const message = data.item.status === 'draft' ? 'Draft saved to Cloudinary. Publish it when ready.' : 'Saved to Cloudinary and published.';
      setNotice(data.cleanupFailed ? `${message} The previous Cloudinary file still needs cleanup.` : message);
      await reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function update(item, changes) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      let data;
      if (changes.file) {
        const body = new FormData();
        body.set('file', changes.file);
        if (changes.label && item.kind !== 'screen') body.set('label', changes.label);
        if (changes.status) body.set('status', changes.status);
        const res = await fetch(`/api/admin/portfolio/${item.id}`, {
          method: 'PATCH',
          body,
          credentials: 'same-origin',
        });
        data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? 'Could not update image');
      } else {
        data = await api(`/api/admin/portfolio/${item.id}`, { method: 'PATCH', body: changes });
      }
      const updated = data.item;
      cancelEdit();
      const message = changes.file
        ? 'Replacement image saved to Cloudinary.'
        : changes.status
          ? (updated.status === 'published' ? 'Published to the site.' : 'Moved to drafts.')
          : 'Label saved.';
      setNotice(data.cleanupFailed ? `${message} The previous Cloudinary file still needs cleanup.` : message);
      await reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm('Delete this item?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await api(`/api/admin/portfolio/${item.id}`, { method: 'DELETE' });
      if (editing?.id === item.id) cancelEdit();
      setNotice(result.cleanupFailed ? 'Removed from the site. The Cloudinary file still needs cleanup.' : isImage ? 'Image removed.' : 'Item removed.');
      await reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div {...(inline ? {} : { role: 'dialog', 'aria-modal': true, 'aria-label': cfg.title, className: 'fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4', onClick: onClose })}>
      <div className={inline ? 'w-full max-w-xl rounded-lg border border-stone-300 bg-white p-5 text-stone-900 sm:p-6' : 'max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 text-stone-900'} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold">{cfg.title}</h3>
          {!inline && <button type="button" onClick={onClose} aria-label="Close" className="text-2xl leading-none text-stone-500 hover:text-stone-900">×</button>}
        </div>

        {isImage && (
          <p className="mb-4 text-sm text-stone-600">
            {cloudinaryReady
              ? 'Images upload to Cloudinary and their delivery URL is saved in MongoDB.'
              : 'Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server to upload images.'}
            {['logo', 'screen'].includes(kind) && ' Replacing an existing slot keeps its current visibility.'}
          </p>
        )}
        <form onSubmit={add} className="grid gap-3">
          {fields.map(([name, label, type = 'text', opts]) => (
            <label key={name} className="text-sm font-semibold">
              {label}
              {type === 'select' ? (
                <select
                  name={name}
                  className={box}
                  value={kind === 'screen' ? (name === 'title' ? selectedShot : selectedDevice) : undefined}
                  onChange={kind === 'screen' ? (event) => {
                    if (name === 'title') setSelectedShot(event.target.value);
                    else if (name === 'device') setSelectedDevice(event.target.value);
                  } : undefined}
                >
                  {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              ) : type === 'textarea' ? (
                <textarea name={name} rows={3} className={box} required={name !== 'steps'} />
              ) : type === 'file' ? (
                <div className="mt-1 space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3">
                  {['logo', 'screen'].includes(kind) && (
                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">Current saved image</p>
                      {currentSlotUrl ? (
                        <img src={currentSlotUrl} alt="Current saved image" className="max-h-36 w-full rounded-md border border-stone-200 bg-white object-contain p-1" />
                      ) : (
                        <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-stone-300 bg-white text-xs text-stone-500">
                          No saved Cloudinary image for this slot
                        </div>
                      )}
                    </div>
                  )}
                  <input
                    ref={createFileRef}
                    name={name}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    className={box}
                    onChange={(event) => {
                      const selected = event.target.files[0] ?? null;
                      if (selected?.size > 2 * 1024 * 1024) {
                        event.target.value = '';
                        setFile(null);
                        setError('Choose a file 2 MB or smaller.');
                        return;
                      }
                      setError('');
                      setFile(selected);
                    }}
                  />
                  {preview && (
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">
                          {currentSlotUrl ? 'Pending replacement preview (not saved yet)' : 'Pending image preview (not saved yet)'}
                        </p>
                        <button type="button" onClick={clearCreateFile} className="text-xs font-semibold text-stone-600 hover:underline">
                          Cancel selection
                        </button>
                      </div>
                      <img src={preview} alt="Pending image preview" className="max-h-44 w-full rounded-md border border-forest-300 bg-white object-contain p-1" />
                    </div>
                  )}
                </div>
              ) : (
                <input name={name} required maxLength={120} className={box} />
              )}
            </label>
          ))}
          {isImage && <label className="text-sm font-semibold">Visibility for new images
            <select name="status" className={box}><option value="draft">Save as draft</option><option value="published">Publish immediately</option></select>
          </label>}
          {notice && <p role="status" className="text-sm font-medium text-forest-800">{notice}</p>}
          {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
          <button disabled={busy || (isImage && !cloudinaryReady)} className="rounded-md bg-forest-700 py-2.5 font-semibold text-white hover:bg-forest-800 disabled:opacity-60">
            {busy ? 'Saving…' : isImage ? (currentSlotUrl ? 'Replace saved image' : 'Save image') : 'Add to site'}
          </button>
        </form>

        {(list.length > 0 || isImage) && (
          <div className="mt-6 border-t border-stone-300 pt-4">
            <h4 className="mb-3 text-sm font-bold">{isImage ? 'Saved Cloudinary images' : 'Added so far'}</h4>
            {list.length === 0 && <p className="rounded-lg border border-dashed border-stone-300 p-4 text-sm text-stone-600">No images uploaded in this section yet.</p>}
            <ul className="space-y-1.5">
              {list.map((it) => {
                const label = it.kind === 'screen' ? shots.get(it.title) ?? it.title : it.title || it.name;
                const savedUrl = cloudinaryUrl(it.imageUrl);
                const isEditingItem = editing?.id === it.id;
                return (
                  <li key={it.id} className="rounded-lg border border-stone-200 px-3 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      {savedUrl ? (
                        <a href={savedUrl} target="_blank" rel="noreferrer" aria-label={`Open ${label}`}>
                          <img src={savedUrl} alt={label} className="h-12 w-16 rounded border border-stone-200 bg-forest-50 object-contain" />
                        </a>
                      ) : isImage ? (
                        <div className="flex h-12 w-16 items-center justify-center rounded border border-dashed border-stone-300 bg-stone-50 text-[10px] text-stone-400">
                          Empty
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold">{label}{it.device ? ` · ${it.device}` : ''}</p>
                        {isImage && <p className="mt-1 text-xs font-medium text-stone-600">{it.status === 'draft' ? 'Draft' : 'Published'} · {savedUrl ? 'Cloudinary' : 'No image'}</p>}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                      {isImage && <button type="button" disabled={busy} onClick={() => update(it, { status: it.status === 'draft' ? 'published' : 'draft' })} className="font-semibold text-forest-700 hover:underline">{it.status === 'draft' ? 'Publish' : 'Unpublish'}</button>}
                      {isImage && <button type="button" disabled={busy} onClick={() => startEdit(it, label)} className="font-semibold text-stone-700 hover:underline">{it.kind === 'screen' ? 'Replace image' : 'Edit / Replace image'}</button>}
                      <button type="button" disabled={busy} onClick={() => remove(it)} className="font-semibold text-red-700 hover:underline">Delete</button>
                    </div>
                    {isEditingItem && (
                      <form
                        className="mt-3 space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const trimmedLabel = editing.label.trim();
                          const labelChanged = it.kind !== 'screen' && trimmedLabel && trimmedLabel !== editing.initialLabel;
                          if (!editing.file && !labelChanged) {
                            setError('Choose a replacement image or update the label before saving.');
                            return;
                          }
                          update(it, {
                            ...(labelChanged ? { label: trimmedLabel } : {}),
                            ...(editing.file ? { file: editing.file } : {}),
                          });
                        }}
                      >
                        <div>
                          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-stone-500">Current saved image</p>
                          {savedUrl ? (
                            <img src={savedUrl} alt={`Current ${label}`} className="max-h-32 w-full rounded border border-stone-200 bg-white object-contain p-1" />
                          ) : (
                            <div className="flex h-20 items-center justify-center rounded border border-dashed border-stone-300 bg-white text-xs text-stone-500">
                              No saved Cloudinary image
                            </div>
                          )}
                        </div>
                        {it.kind !== 'screen' && (
                          <label className="block font-semibold">
                            Image label
                            <input
                              value={editing.label}
                              required
                              maxLength={80}
                              className={box}
                              onChange={(event) => setEditing((prev) => ({ ...prev, label: event.target.value }))}
                            />
                          </label>
                        )}
                        <label className="block font-semibold">
                          Replace image (JPG, PNG or WebP, max 2 MB)
                          <input
                            ref={editFileRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className={box}
                            onChange={(event) => {
                              const selected = event.target.files[0] ?? null;
                              if (selected?.size > 2 * 1024 * 1024) {
                                event.target.value = '';
                                setEditing((prev) => ({ ...prev, file: null }));
                                setError('Choose a file 2 MB or smaller.');
                                return;
                              }
                              setError('');
                              setEditing((prev) => ({ ...prev, file: selected }));
                            }}
                          />
                        </label>
                        {editPreview && (
                          <div>
                            <div className="mb-1 flex items-center justify-between">
                              <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">Pending replacement preview (not saved yet)</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing((prev) => ({ ...prev, file: null }));
                                  if (editFileRef.current) editFileRef.current.value = '';
                                }}
                                className="text-xs font-semibold text-stone-600 hover:underline"
                              >
                                Clear file
                              </button>
                            </div>
                            <img src={editPreview} alt="Pending replacement preview" className="max-h-36 w-full rounded border border-forest-300 bg-white object-contain p-1" />
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <button disabled={busy || (Boolean(editing.file) && !cloudinaryReady)} className="btn-admin">
                            {busy ? 'Saving…' : 'Save changes'}
                          </button>
                          <button type="button" disabled={busy} className="btn-admin-ghost" onClick={cancelEdit}>
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
