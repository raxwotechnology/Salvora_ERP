import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, errMsg } from '@/lib/client-api';
import { optimizeImage } from '@/lib/media-utils';
import { Sortable } from '@/components/admin/Sortable';
import { BRAND, RAXWO, ROLES } from './portfolioData';

function sendFormWithProgress(url, method, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.withCredentials = true;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        data = {};
      }
      if (xhr.status === 401 && typeof window !== 'undefined') {
        window.location.href = '/admin/login';
        reject(new Error('Please sign in again'));
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        reject(new Error(data.error ?? 'Could not save'));
      }
    };
    xhr.onerror = () => reject(new Error('Network error. Check your connection and try again.'));
    xhr.send(formData);
  });
}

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
const Ctx = createContext({ items: [], content: {}, categories: [], isPreview: false, loaded: false, reload: () => {} });
export const usePortfolio = () => useContext(Ctx);

export function PortfolioProvider({ children, admin = false }) {
  const [items, setItems] = useState([]);
  const [content, setContent] = useState({});
  const [categories, setCategories] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [imageStorage, setImageStorage] = useState("");

  const reload = useCallback(() => {
    setLoadError("");
    return api(admin ? '/api/admin/portfolio' : '/api/portfolio')
      .then((d) => {
        setItems(d.items ?? []);
        setContent(d.content ?? {});
        setCategories(d.categories ?? []);
        setImageStorage(d.imageStorage ?? "");
      })
      .catch((error) => setLoadError(errMsg(error)))
      .finally(() => setLoaded(true));
  }, [admin]);

  useEffect(() => {
    reload();
  }, [reload]);

  return (
    <Ctx.Provider value={{ items, content, categories, isPreview: admin, loaded, loadError, imageStorage, reload }}>
      {children}
    </Ctx.Provider>
  );
}

export const useKind = (kind) => usePortfolio().items.filter((i) => i.kind === kind);
/** Admin-edited version of a section, or the built-in default when none was saved. */
export const useSection = (name, fallback) => usePortfolio().content[name] ?? fallback;
export function useBrand() {
  const { content, items, isPreview } = usePortfolio();
  const logo = items.find((item) => item.kind === 'logo');
  const activeUrl = isPreview && logo?.pendingImageUrl ? logo.pendingImageUrl : logo?.imageUrl;
  return {
    ...BRAND,
    ...content.brand,
    icon: cloudinaryUrl(activeUrl),
    logoDraftBadge: isPreview
      ? logo?.pendingImageUrl
        ? 'Draft replacement'
        : logo?.status === 'draft'
          ? 'Draft'
          : ''
      : '',
  };
}
/** Image sources and preview badge for one screenshot slot from saved Cloudinary records only. */
export function useShotInfo(shot, device, fallbackShot) {
  const { items, isPreview } = usePortfolio();
  const up =
    items.find((i) => i.kind === 'screen' && i.title === shot && i.device === device) ??
    (fallbackShot ? items.find((i) => i.kind === 'screen' && i.title === fallbackShot && i.device === device) : null);
  const rawUrl = isPreview && up?.pendingImageUrl ? up.pendingImageUrl : up?.imageUrl;
  const url = cloudinaryUrl(rawUrl);
  const draftBadge = isPreview
    ? up?.pendingImageUrl
      ? 'Draft replacement'
      : up?.status === 'draft'
        ? 'Draft'
        : ''
    : '';
  return { srcs: url ? [url] : [], draftBadge };
}
export function useShotSrcs(shot, device) {
  return useShotInfo(shot, device).srcs;
}

const HERO_SCREENS = [
  ['hero-dashboard', 'Hero — admin dashboard (PC)'],
  ['hero-customer', 'Hero — customer booking (Mobile)'],
];
const ALL_DEVICES = [['pc', 'PC'], ['tab', 'Tablet'], ['mobile', 'Mobile']];
function devicesForShot(shot) {
  if (shot === 'hero-dashboard') return [['pc', 'PC (Hero Laptop)']];
  if (shot === 'hero-customer') return [['mobile', 'Mobile (Hero Phone)']];
  return ALL_DEVICES;
}

const FILE = ['file', 'Image (JPG, PNG or WebP, max 2 MB)', 'file'];
export const KINDS = {
  logo: { title: 'Site logo', fields: [['name', 'Logo name'], FILE] },
  client: { title: 'Trusted customers', fields: [['name', 'Customer / salon name'], FILE] },
  gallery: {
    title: 'Gallery photos',
    fields: [
      ['title', 'Caption'],
      ['altText', 'Alt text (required to publish)'],
      ['galleryType', 'Category filter', 'select', [['system', 'System Screenshots'], ['shop', 'In-Salon Photos']]],
      FILE,
    ],
  },
  website: {
    title: 'Website screenshots',
    fields: [
      ['shop', 'Company website', 'select', []],
      ['title', 'Screenshot caption'],
      ['altText', 'Alt text (optional)'],
      FILE,
    ],
  },
  testimonial: {
    title: 'Testimonials',
    fields: [['name', 'Customer name'], ['shop', 'Salon'], ['rating', 'Rating', 'select', [5, 4, 3, 2, 1].map((n) => [n, `${n} stars`])], ['text', 'What they said', 'textarea']],
  },
  video: {
    title: 'Feature videos',
    fields: [
      ['title', 'Feature title'],
      ['text', 'Short description', 'textarea'],
      ['youtube', 'Video URL (YouTube, Vimeo, or Cloudinary video URL)'],
      ['steps', 'Numbered explanation steps (one step per line)', 'textarea'],
    ],
  },
  screen: {
    title: 'Product screenshots',
    fields: [['title', 'Screen', 'select', HERO_SCREENS], ['device', 'Device', 'select', [['pc', 'PC'], ['tab', 'Tablet'], ['mobile', 'Mobile']]], FILE],
  },
  voice: { title: 'Customer voice videos', fields: [['name', 'Customer name'], ['shop', 'Salon'], ['youtube', 'Video URL (YouTube, Vimeo, or Cloudinary)']] },
};

const box = 'field mt-1';

export function Manager({ kind, onClose, inline = false }) {
  const { reload, content, categories, imageStorage } = usePortfolio();
  const list = useKind(kind);
  const cfg = KINDS[kind];
  const shots = new Map([
    ...HERO_SCREENS,
    ...(content.roles ?? ROLES).flatMap((role) =>
      role.modules.map((module) => [module.shot, `${role.name} — ${module.title}`]),
    ),
  ]);
  const shotOptions = [...shots];
  const websiteList = Array.isArray(content.about?.websites) && content.about.websites.length > 0
    ? content.about.websites
    : RAXWO.websites;
  const websiteOptions = websiteList.map((w) => [w.id || w.name, w.name]);
  const websiteNames = new Map(websiteOptions);
  const categoryOptions = [['', 'Auto-match from filter'], ...categories.map((c) => [c.id, c.name])];
  const [selectedShot, setSelectedShot] = useState(shotOptions[0]?.[0] ?? 'hero-dashboard');
  const [selectedDevice, setSelectedDevice] = useState(() => devicesForShot(shotOptions[0]?.[0] ?? 'hero-dashboard')[0][0]);
  const allowedDevices = devicesForShot(selectedShot);
  const fields = kind === 'screen'
    ? [['title', 'Screen', 'select', shotOptions], ['device', 'Device', 'select', allowedDevices], FILE]
    : kind === 'website'
      ? [['shop', 'Company website', 'select', websiteOptions], ...cfg.fields.slice(1)]
      : kind === 'gallery' && categories.length > 0
        ? [cfg.fields[0], cfg.fields[1], cfg.fields[2], ['categoryId', 'Managed category (from Categories)', 'select', categoryOptions], cfg.fields[3]]
        : cfg.fields;
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dragOver, setDragOver] = useState(false);
  const [orderedList, setOrderedList] = useState(list);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [editing, setEditing] = useState(null);
  const [editPreview, setEditPreview] = useState('');
  const createFileRef = useRef(null);
  const editFileRef = useRef(null);
  const isImage = fields.some(([, , type]) => type === 'file');
  const isVideo = kind === 'video';
  const isTestimonial = kind === 'testimonial';
  const isVoice = kind === 'voice';
  const supportsStatus = isImage || isVideo || isTestimonial || isVoice;
  const cloudinaryReady = imageStorage === 'cloudinary';

  useEffect(() => {
    setOrderedList(list);
  }, [list]);

  useEffect(() => {
    if (kind !== 'screen') return;
    const valid = devicesForShot(selectedShot);
    if (!valid.some(([d]) => d === selectedDevice)) {
      setSelectedDevice(valid[0][0]);
    }
  }, [kind, selectedShot, selectedDevice]);

  const filteredList = orderedList.filter((it) => {
    if (statusFilter === 'published') return it.status !== 'draft';
    if (statusFilter === 'draft') return it.status === 'draft' || Boolean(it.hasPendingReplacement);
    return true;
  });

  function applySelectedFile(selected) {
    if (!selected) {
      setFile(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      if (createFileRef.current) createFileRef.current.value = '';
      setFile(null);
      setError('Choose a JPG, PNG or WebP image.');
      return;
    }
    if (selected.size > 2 * 1024 * 1024) {
      if (createFileRef.current) createFileRef.current.value = '';
      setFile(null);
      setError('Choose a file 2 MB or smaller.');
      return;
    }
    setError('');
    setFile(selected);
  }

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
    setEditing({
      id: item.id,
      label,
      initialLabel: label,
      altText: item.altText ?? '',
      initialAltText: item.altText ?? '',
      galleryType: item.galleryType ?? 'system',
      initialGalleryType: item.galleryType ?? 'system',
      categoryId: item.categoryId ?? '',
      initialCategoryId: item.categoryId ?? '',
      shop: item.shop ?? (kind === 'website' ? (websiteOptions[0]?.[0] ?? '') : ''),
      initialShop: item.shop ?? '',
      rating: item.rating ?? 5,
      text: item.text ?? '',
      youtube: item.videoUrl || (item.youtube ? `https://www.youtube.com/watch?v=${item.youtube}` : ''),
      steps: (item.steps ?? []).join('\n'),
      replaceStatus: item.kind === 'screen' || item.kind === 'logo' ? 'draft' : 'published',
      file: null,
    });
  }

  function cancelEdit() {
    setEditing(null);
    if (editFileRef.current) editFileRef.current.value = '';
  }

  async function persistOrder(next) {
    const previous = orderedList;
    setOrderedList(next);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api('/api/admin/portfolio/reorder', {
        method: 'PATCH',
        body: { ids: next.map((it) => it.id) },
      });
      await reload();
      setNotice('Display order saved.');
    } catch (err) {
      setOrderedList(previous);
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function reorder(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= orderedList.length) return;
    const next = [...orderedList];
    [next[index], next[target]] = [next[target], next[index]];
    await persistOrder(next);
  }

  async function add(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setUploadProgress(isImage ? 0 : null);
    setError('');
    setNotice('');
    try {
      const body = new FormData(form);
      body.set('kind', kind);
      if (isImage && file) body.set('file', file);
      const data = isImage
        ? await sendFormWithProgress('/api/admin/portfolio', 'POST', body, setUploadProgress)
        : await (async () => {
            const res = await fetch('/api/admin/portfolio', { method: 'POST', body, credentials: 'same-origin' });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(json.error ?? 'Could not save');
            return json;
          })();
      form.reset();
      if (kind === 'screen') {
        setSelectedShot(shotOptions[0]?.[0] ?? 'hero-dashboard');
        setSelectedDevice('pc');
      }
      clearCreateFile();
      const message = isImage
        ? data.item.hasPendingReplacement
          ? 'Draft replacement saved to Cloudinary. The current live image stays public until you click Publish draft replacement.'
          : data.item.status === 'draft'
            ? 'Draft saved to Cloudinary. Publish it when ready.'
            : 'Saved to Cloudinary and published.'
        : data.item.status === 'draft'
          ? 'Saved as draft.'
          : 'Saved and published.';
      setNotice(data.cleanupFailed ? `${message} The previous Cloudinary file still needs cleanup.` : message);
      await reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
      setUploadProgress(null);
    }
  }

  async function update(item, changes) {
    setBusy(true);
    setUploadProgress(changes.file ? 0 : null);
    setError('');
    setNotice('');
    try {
      let data;
      if (changes.file) {
        const body = new FormData();
        body.set('file', changes.file);
        if (changes.label && item.kind !== 'screen') body.set('label', changes.label);
        if (changes.altText !== undefined) body.set('altText', changes.altText);
        if (changes.galleryType) body.set('galleryType', changes.galleryType);
        if (changes.categoryId !== undefined) body.set('categoryId', changes.categoryId);
        if (changes.shop) body.set('shop', changes.shop);
        if (changes.status) body.set('status', changes.status);
        data = await sendFormWithProgress(`/api/admin/portfolio/${item.id}`, 'PATCH', body, setUploadProgress);
      } else {
        data = await api(`/api/admin/portfolio/${item.id}`, { method: 'PATCH', body: changes });
      }
      const updated = data.item;
      cancelEdit();
      const message = changes.file
        ? updated.hasPendingReplacement
          ? 'Draft replacement saved to Cloudinary. Live image stays unchanged until published.'
          : 'Replacement image saved to Cloudinary.'
        : changes.discardPending
          ? 'Pending draft replacement discarded.'
          : changes.status
            ? (updated.status === 'published' ? 'Published to the site.' : 'Moved to drafts.')
            : 'Changes saved.';
      setNotice(data.cleanupFailed ? `${message} The previous Cloudinary file still needs cleanup.` : message);
      await reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
      setUploadProgress(null);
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
                  <div
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragOver(false);
                      applySelectedFile(event.dataTransfer.files?.[0] ?? null);
                    }}
                    className={`rounded-lg border-2 border-dashed p-3 text-center transition ${dragOver ? 'border-forest-600 bg-forest-50' : 'border-stone-300 bg-white'}`}
                  >
                    <p className="mb-2 text-xs font-medium text-stone-600">Drag &amp; drop a JPG, PNG or WebP image here, or browse below</p>
                    <input
                      ref={createFileRef}
                      name={name}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required={!file}
                      className={box}
                      onChange={(event) => applySelectedFile(event.target.files[0] ?? null)}
                    />
                  </div>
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
                <input name={name} required={name !== 'altText'} maxLength={name === 'altText' ? 160 : 120} className={box} />
              )}
            </label>
          ))}
          {supportsStatus && <label className="text-sm font-semibold">Visibility
            <select name="status" defaultValue={isImage ? 'draft' : 'published'} className={box}><option value="draft">Save as draft</option><option value="published">Publish immediately</option></select>
          </label>}
          {uploadProgress !== null && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-forest-800">
                <span>Uploading to Cloudinary…</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-forest-100">
                <div className="h-full rounded-full bg-forest-600 transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}
          {notice && <p role="status" className="rounded-md border border-forest-200 bg-forest-50 px-3 py-2 text-sm font-medium text-forest-800">{notice}</p>}
          {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
          <button disabled={busy || (isImage && !cloudinaryReady)} className="rounded-md bg-forest-700 py-2.5 font-semibold text-white hover:bg-forest-800 disabled:opacity-60">
            {busy ? 'Saving…' : isImage ? (currentSlotUrl ? 'Replace saved image' : 'Save image') : 'Add to site'}
          </button>
        </form>

        {(orderedList.length > 0 || isImage) && (
          <div className="mt-6 border-t border-stone-300 pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold">{isImage ? 'Saved Cloudinary images' : 'Added so far'}</h4>
              {supportsStatus && orderedList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                  {[
                    ['all', `All (${orderedList.length})`],
                    ['published', `Published (${orderedList.filter((i) => i.status !== 'draft').length})`],
                    ['draft', `Drafts (${orderedList.filter((i) => i.status === 'draft').length})`],
                  ].map(([key, lbl]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatusFilter(key)}
                      aria-pressed={statusFilter === key}
                      className={`rounded-full px-3 py-1 transition ${statusFilter === key ? 'bg-forest-700 text-white' : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'}`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {filteredList.length === 0 && (
              <p className="rounded-lg border border-dashed border-stone-300 p-4 text-sm text-stone-600">
                {orderedList.length === 0 ? 'No items added in this section yet.' : 'No items match this status filter.'}
              </p>
            )}
            <Sortable
              items={filteredList}
              getId={(it) => it.id}
              onReorder={(nextFiltered) => {
                if (statusFilter === 'all') {
                  persistOrder(nextFiltered);
                }
              }}
              className="space-y-1.5"
              render={(it, handle) => {
                const index = orderedList.findIndex((x) => x.id === it.id);
                const label = it.kind === 'screen' ? shots.get(it.title) ?? it.title : it.title || it.name;
                const savedUrl = cloudinaryUrl(it.imageUrl);
                const isEditingItem = editing?.id === it.id;
                const metaLabel = it.kind === 'gallery'
                  ? `${it.galleryType === 'shop' ? 'In-Salon Photos' : 'System Screenshots'}${it.categoryName ? ` · ${it.categoryName}` : ''}`
                  : it.kind === 'website'
                    ? (websiteNames.get(it.shop) || it.shop)
                    : it.videoSource
                      ? it.videoSource.toUpperCase()
                      : '';
                const pendingUrl = cloudinaryUrl(it.pendingImageUrl);
                return (
                  <div className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      {statusFilter === 'all' && orderedList.length > 1 && handle}
                      {savedUrl ? (
                        <a href={savedUrl} target="_blank" rel="noreferrer" aria-label={`Open ${label}`}>
                          <img src={savedUrl} alt={label} className="h-12 w-16 rounded border border-stone-200 bg-forest-50 object-contain" />
                        </a>
                      ) : isImage ? (
                        <div className="flex h-12 w-16 items-center justify-center rounded border border-dashed border-stone-300 bg-stone-50 text-[10px] text-stone-400">
                          Empty
                        </div>
                      ) : null}
                      {pendingUrl && (
                        <a href={pendingUrl} target="_blank" rel="noreferrer" aria-label={`Open pending replacement for ${label}`} className="relative">
                          <img src={pendingUrl} alt={`Pending ${label}`} className="h-12 w-16 rounded border-2 border-amber-400 bg-amber-50 object-contain" />
                          <span className="absolute -right-1 -top-1 rounded bg-amber-500 px-1 text-[9px] font-bold uppercase text-white">Draft</span>
                        </a>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold">{label}{it.device ? ` · ${it.device}` : ''}</p>
                        <p className="mt-1 text-xs font-medium text-stone-600">
                          {it.status === 'draft' ? 'Draft' : 'Published'}
                          {pendingUrl ? ' · Pending draft replacement' : ''}
                          {metaLabel ? ` · ${metaLabel}` : ''}
                          {isImage ? ` · ${savedUrl ? 'Cloudinary' : 'No image'}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                      {pendingUrl && (
                        <>
                          <button type="button" disabled={busy} onClick={() => update(it, { status: 'published' })} className="font-semibold text-forest-700 hover:underline">Publish draft replacement</button>
                          <button type="button" disabled={busy} onClick={() => update(it, { discardPending: true })} className="font-semibold text-amber-800 hover:underline">Discard draft</button>
                        </>
                      )}
                      {supportsStatus && !pendingUrl && <button type="button" disabled={busy} onClick={() => update(it, { status: it.status === 'draft' ? 'published' : 'draft' })} className="font-semibold text-forest-700 hover:underline">{it.status === 'draft' ? 'Publish' : 'Unpublish'}</button>}
                      <button type="button" disabled={busy} onClick={() => startEdit(it, label)} className="font-semibold text-stone-700 hover:underline">
                        {it.kind === 'screen' ? 'Replace image' : isImage ? 'Edit / Replace image' : 'Edit'}
                      </button>
                      {orderedList.length > 1 && (
                        <>
                          <button type="button" disabled={busy || index <= 0} onClick={() => reorder(index, -1)} className="font-semibold text-stone-600 hover:underline disabled:opacity-40">Move up</button>
                          <button type="button" disabled={busy || index >= orderedList.length - 1} onClick={() => reorder(index, 1)} className="font-semibold text-stone-600 hover:underline disabled:opacity-40">Move down</button>
                        </>
                      )}
                      <button type="button" disabled={busy} onClick={() => remove(it)} className="font-semibold text-red-700 hover:underline">Delete</button>
                    </div>
                    {isEditingItem && isVideo && (
                      <form
                        className="mt-3 space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
                        onSubmit={(event) => {
                          event.preventDefault();
                          update(it, {
                            title: editing.label.trim(),
                            text: editing.text.trim(),
                            youtube: editing.youtube.trim(),
                            steps: editing.steps,
                          });
                        }}
                      >
                        <label className="block font-semibold">
                          Feature title
                          <input value={editing.label} required maxLength={100} className={box} onChange={(e) => setEditing((prev) => ({ ...prev, label: e.target.value }))} />
                        </label>
                        <label className="block font-semibold">
                          Short description
                          <textarea rows={2} maxLength={400} className={box} value={editing.text} onChange={(e) => setEditing((prev) => ({ ...prev, text: e.target.value }))} />
                        </label>
                        <label className="block font-semibold">
                          Video URL (YouTube, Vimeo, or Cloudinary)
                          <input value={editing.youtube} required maxLength={400} className={box} onChange={(e) => setEditing((prev) => ({ ...prev, youtube: e.target.value }))} />
                        </label>
                        <label className="block font-semibold">
                          Numbered explanation steps (one per line)
                          <textarea rows={3} maxLength={800} className={box} value={editing.steps} onChange={(e) => setEditing((prev) => ({ ...prev, steps: e.target.value }))} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button disabled={busy} className="btn-admin">{busy ? 'Saving…' : 'Save video'}</button>
                          <button type="button" disabled={busy} className="btn-admin-ghost" onClick={cancelEdit}>Cancel</button>
                        </div>
                      </form>
                    )}
                    {isEditingItem && isTestimonial && (
                      <form
                        className="mt-3 space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
                        onSubmit={(event) => {
                          event.preventDefault();
                          update(it, {
                            name: editing.label.trim(),
                            shop: editing.shop.trim(),
                            rating: Number(editing.rating),
                            text: editing.text.trim(),
                          });
                        }}
                      >
                        <label className="block font-semibold">
                          Customer name
                          <input value={editing.label} required maxLength={80} className={box} onChange={(e) => setEditing((prev) => ({ ...prev, label: e.target.value }))} />
                        </label>
                        <label className="block font-semibold">
                          Salon
                          <input value={editing.shop} required maxLength={80} className={box} onChange={(e) => setEditing((prev) => ({ ...prev, shop: e.target.value }))} />
                        </label>
                        <label className="block font-semibold">
                          Rating
                          <select className={box} value={editing.rating} onChange={(e) => setEditing((prev) => ({ ...prev, rating: Number(e.target.value) }))}>
                            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
                          </select>
                        </label>
                        <label className="block font-semibold">
                          Review text
                          <textarea rows={3} required maxLength={400} className={box} value={editing.text} onChange={(e) => setEditing((prev) => ({ ...prev, text: e.target.value }))} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button disabled={busy} className="btn-admin">{busy ? 'Saving…' : 'Save testimonial'}</button>
                          <button type="button" disabled={busy} className="btn-admin-ghost" onClick={cancelEdit}>Cancel</button>
                        </div>
                      </form>
                    )}
                    {isEditingItem && isVoice && (
                      <form
                        className="mt-3 space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
                        onSubmit={(event) => {
                          event.preventDefault();
                          update(it, {
                            name: editing.label.trim(),
                            shop: editing.shop.trim(),
                            youtube: editing.youtube.trim(),
                          });
                        }}
                      >
                        <label className="block font-semibold">
                          Customer name
                          <input value={editing.label} required maxLength={80} className={box} onChange={(e) => setEditing((prev) => ({ ...prev, label: e.target.value }))} />
                        </label>
                        <label className="block font-semibold">
                          Salon
                          <input value={editing.shop} required maxLength={80} className={box} onChange={(e) => setEditing((prev) => ({ ...prev, shop: e.target.value }))} />
                        </label>
                        <label className="block font-semibold">
                          Video URL (YouTube, Vimeo, or Cloudinary)
                          <input value={editing.youtube} required maxLength={400} className={box} onChange={(e) => setEditing((prev) => ({ ...prev, youtube: e.target.value }))} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button disabled={busy} className="btn-admin">{busy ? 'Saving…' : 'Save voice video'}</button>
                          <button type="button" disabled={busy} className="btn-admin-ghost" onClick={cancelEdit}>Cancel</button>
                        </div>
                      </form>
                    )}
                    {isEditingItem && isImage && (
                      <form
                        className="mt-3 space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const trimmedLabel = editing.label.trim();
                          const trimmedAlt = editing.altText.trim();
                          const labelChanged = it.kind !== 'screen' && trimmedLabel && trimmedLabel !== editing.initialLabel;
                          const altChanged = (it.kind === 'gallery' || it.kind === 'website') && trimmedAlt !== editing.initialAltText;
                          const galleryTypeChanged = it.kind === 'gallery' && editing.galleryType !== editing.initialGalleryType;
                          const categoryChanged = it.kind === 'gallery' && editing.categoryId !== editing.initialCategoryId;
                          const shopChanged = it.kind === 'website' && editing.shop !== editing.initialShop;
                          if (!editing.file && !labelChanged && !altChanged && !galleryTypeChanged && !categoryChanged && !shopChanged) {
                            setError('Choose a replacement image or update a field before saving.');
                            return;
                          }
                          update(it, {
                            ...(labelChanged ? { label: trimmedLabel } : {}),
                            ...(altChanged ? { altText: trimmedAlt } : {}),
                            ...(galleryTypeChanged ? { galleryType: editing.galleryType } : {}),
                            ...(categoryChanged ? { categoryId: editing.categoryId || null } : {}),
                            ...(shopChanged ? { shop: editing.shop } : {}),
                            ...(editing.file ? { file: editing.file, ...((it.kind === 'screen' || it.kind === 'logo') ? { status: editing.replaceStatus } : {}) } : {}),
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
                        {it.kind === 'gallery' && (
                          <>
                            <label className="block font-semibold">
                              Gallery filter
                              <select className={box} value={editing.galleryType} onChange={(e) => setEditing((prev) => ({ ...prev, galleryType: e.target.value }))}>
                                <option value="system">System Screenshots</option>
                                <option value="shop">In-Salon Photos</option>
                              </select>
                            </label>
                            {categories.length > 0 && (
                              <label className="block font-semibold">
                                Managed category
                                <select className={box} value={editing.categoryId} onChange={(e) => setEditing((prev) => ({ ...prev, categoryId: e.target.value }))}>
                                  <option value="">None / Unassigned</option>
                                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                              </label>
                            )}
                          </>
                        )}
                        {(it.kind === 'screen' || it.kind === 'logo') && it.status !== 'draft' && (
                          <label className="block font-semibold">
                            Replacement mode
                            <select className={box} value={editing.replaceStatus} onChange={(e) => setEditing((prev) => ({ ...prev, replaceStatus: e.target.value }))}>
                              <option value="draft">Save as draft (keep current image public until published)</option>
                              <option value="published">Publish immediately</option>
                            </select>
                          </label>
                        )}
                        {it.kind === 'website' && (
                          <label className="block font-semibold">
                            Company website
                            <select className={box} value={editing.shop} onChange={(e) => setEditing((prev) => ({ ...prev, shop: e.target.value }))}>
                              {websiteOptions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                          </label>
                        )}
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
                        {(it.kind === 'gallery' || it.kind === 'website') && (
                          <label className="block font-semibold">
                            Alt text {it.kind === 'gallery' ? '(required to publish)' : '(optional)'}
                            <input
                              value={editing.altText}
                              maxLength={160}
                              className={box}
                              onChange={(event) => setEditing((prev) => ({ ...prev, altText: event.target.value }))}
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
                  </div>
                );
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
