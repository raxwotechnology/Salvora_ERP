import { useState } from 'react';
import { api, errMsg } from '@/lib/client-api';
import { BOOKING, BRAND, COMPARE, HERO, PLANS, RAXWO, ROLES, STACK, STATS, WHY_US } from './portfolioData';
import { Icon, ICON_OPTIONS } from './Icon';
import { usePortfolio } from './adminTools';

// A tiny schema language: obj / list (of objects) / rows (of [a, b, c] tuples) plus a few leaf types.
const text = (k, label) => ({ t: 'text', k, label });
const icon = (k, label) => ({ t: 'icon', k, label });
const area = (k, label) => ({ t: 'area', k, label });
const lines = (k, label) => ({ t: 'lines', k, label });
const num = (k, label) => ({ t: 'num', k, label });
const bool = (k, label) => ({ t: 'bool', k, label });
const pairs = (k, label) => ({ t: 'pairs', k, label });
const obj = (fields) => ({ t: 'obj', fields });
const list = (k, label, fields, blank) => ({ t: 'list', k, label, fields, blank });
const rows = (k, label, cols, blank, cell) => ({ t: 'rows', k, label, cols, blank, cell });

const moduleFields = [
  icon('emoji', 'Icon'), text('title', 'Title'), text('shot', 'Screenshot name (used when uploading screenshots)'),
  area('desc', 'Description'), lines('subtopics', 'Highlights (one per line)'), lines('steps', 'How to use (one step per line)'),
];

export const SECTIONS = {
  brand: {
    title: 'Brand & contact', fallback: BRAND,
    schema: obj([text('name', 'Name'), text('tagline', 'Tagline'), text('company', 'Company'), text('whatsapp', 'WhatsApp number (country code, no +)'), text('phone', 'Phone (shown on the page)'), text('email', 'Email'), text('address', 'Location')]),
  },
  hero: {
    title: 'Home hero & CTA',
    fallback: HERO,
    schema: obj([
      area('headline', 'Headline'),
      area('sub', 'Sub text'),
      text('builtForLabel', 'Rotating label (e.g. Built for)'),
      lines('rotateWords', 'Animated rotating words (one per line)'),
      text('primaryCtaLabel', 'Primary button label (e.g. Book a free demo)'),
      text('primaryCtaHref', 'Primary button link (e.g. #contact)'),
      text('secondaryCtaLabel', 'Secondary button label (e.g. See what it does)'),
      text('secondaryCtaHref', 'Secondary button link (e.g. #features)'),
      lines('highlights', 'Checkmark highlights below buttons (one per line)'),
    ]),
  },
  booking: {
    title: 'Booking & appointment preview',
    fallback: BOOKING,
    schema: obj([
      text('heading', 'Steps card heading'),
      rows('steps', 'Booking steps', ['Icon name', 'Step title', 'Description'], ['calendar', '', '']),
      text('kicker', 'Preview header kicker (e.g. BOOKING PREVIEW)'),
      text('title', 'Preview header title (e.g. Salon appointment)'),
      text('badge', 'Preview badge (e.g. Sample booking)'),
      text('servicesTitle', 'Services list heading'),
      list(
        'services',
        'Salon services (name, category, duration)',
        [text('name', 'Service name'), text('category', 'Category'), text('duration', 'Duration (e.g. 45 min)')],
        { name: 'New service', category: 'Salon service', duration: '45 min' },
      ),
      text('branch', 'Default branch'),
      text('selectedService', 'Default highlighted service'),
      text('duration', 'Default duration'),
      text('timeLabel', 'Time label (e.g. Example time)'),
      text('time', 'Example time (e.g. 10:30 AM)'),
      text('statusBadge', 'Review status badge (e.g. Ready for review)'),
      text('bookingType', 'Booking mode (e.g. Online)'),
      text('paymentNote', 'Payment note (e.g. Review details)'),
    ]),
  },
  stats: { title: 'Numbers', fallback: STATS, schema: rows(null, 'Numbers', ['Icon name', 'Value (e.g. 50+)', 'Label'], ['', '', '']) },
  plans: {
    title: 'Pricing plans', fallback: PLANS,
    schema: list(null, 'Plans', [text('id', 'Id (letters, no spaces)'), icon('emoji', 'Icon'), text('name', 'Name'), num('lkr', 'Price LKR per month (empty = Custom)'), num('usd', 'Price USDT per month'), text('for', 'For'), lines('features', 'Features (one per line)'), bool('popular', 'Mark as most popular')],
      { id: 'new', emoji: 'scissors', name: 'New plan', lkr: null, usd: null, for: '', features: [], popular: false }),
  },
  compare: {
    title: 'Compare table', fallback: COMPARE,
    schema: rows(null, 'Rows (type yes / no, or any text)', ['Feature', ...PLANS.map((p) => p.name)], ['', 'no', 'no'], true),
  },
  why: { title: 'Why choose us', fallback: WHY_US, schema: rows(null, 'Reasons', ['Icon name', 'Title', 'Text'], ['', '', '']) },
  stack: {
    title: 'Tech stack', fallback: STACK,
    schema: list(null, 'Groups', [text('group', 'Group name'), pairs('items', 'Items (one per line: icon | name)')], { group: 'New group', items: [] }),
  },
  about: {
    title: 'About the product', fallback: RAXWO,
    schema: obj([area('about', 'About text'), rows('values', 'Mission / vision / promise', ['Icon name', 'Title', 'Text'], ['', '', '']), list('websites', 'Websites (their pictures come from files in /public/portfolio/raxwo)', [text('name', 'Name'), text('url', 'Website link')], { name: '', url: '' })]),
  },
  roles: {
    title: 'Features by role', fallback: ROLES,
    schema: list(null, 'User roles', [text('id', 'Id (letters, no spaces)'), icon('emoji', 'Icon'), text('name', 'Name'), area('intro', 'Intro'), list('modules', 'Features', moduleFields, { emoji: 'sparkle', title: 'New feature', shot: 'new-feature', desc: '', subtopics: [], steps: [] })],
      { id: 'new-role', emoji: 'users', name: 'New role', intro: '', modules: [] }),
  },
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const box = 'field mt-1';
const cellText = (v) => (v === true ? 'yes' : v === false ? 'no' : String(v ?? ''));
const cellValue = (v) => (v.trim().toLowerCase() === 'yes' ? true : v.trim().toLowerCase() === 'no' ? false : v);

function IconPicker({ value, onChange }) {
  const current = value || 'sparkle';
  const hasCurrent = ICON_OPTIONS.some(([k]) => k === current);
  return (
    <div className="mt-1 flex items-center gap-2">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-300 bg-white text-forest-700" title={current}>
        <Icon name={current} className="h-5 w-5" />
      </span>
      <select className="field" value={current} onChange={(e) => onChange(e.target.value)}>
        {!hasCurrent && <option value={current}>{current}</option>}
        {ICON_OPTIONS.map(([k, lbl]) => (
          <option key={k} value={k}>{lbl}</option>
        ))}
      </select>
    </div>
  );
}

function Leaf({ node, value, onChange }) {
  const label = <span className="text-sm font-semibold">{node.label}</span>;
  if (node.t === 'icon')
    return (
      <label className="block">
        {label}
        <IconPicker value={value} onChange={onChange} />
      </label>
    );
  if (node.t === 'bool')
    return (
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /> {node.label}
      </label>
    );
  if (node.t === 'num')
    return (
      <label className="block">{label}
        <input type="number" min="0" className={box} value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />
      </label>
    );
  if (node.t === 'area')
    return <label className="block">{label}<textarea rows={3} className={box} value={value ?? ''} onChange={(e) => onChange(e.target.value)} /></label>;
  if (node.t === 'lines')
    return (
      <label className="block">{label}
        <textarea rows={4} className={box} value={(value ?? []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} />
      </label>
    );
  if (node.t === 'pairs')
    return (
      <label className="block">{label}
        <textarea rows={4} className={box} value={(value ?? []).map(([a, b]) => `${a} | ${b}`).join('\n')}
          onChange={(e) => onChange(e.target.value.split('\n').map((l) => { const [a, ...b] = l.split('|'); return [a.trim(), b.join('|').trim()]; }))} />
      </label>
    );
  return <label className="block">{label}<input className={box} value={value ?? ''} onChange={(e) => onChange(e.target.value)} /></label>;
}

function Node({ node, value, onChange }) {
  if (node.t === 'obj')
    return (
      <div className="grid gap-3">
        {node.fields.map((f) => (
          <Node key={f.k} node={f} value={value?.[f.k]} onChange={(v) => onChange({ ...value, [f.k]: v })} />
        ))}
      </div>
    );
  if (node.t === 'list' || node.t === 'rows') return <Rows node={node} value={value ?? []} onChange={onChange} />;
  return <Leaf node={node} value={value} onChange={onChange} />;
}

function Rows({ node, value, onChange }) {
  const set = (i, v) => onChange(value.map((x, j) => (j === i ? v : x)));
  const move = (i, d) => {
    const to = i + d;
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    [next[i], next[to]] = [next[to], next[i]];
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      {node.label && <div className="font-mono text-xs uppercase tracking-widest text-stone-500">{node.label}</div>}
      {value.map((item, i) => (
        <div key={i} className="rounded-md border border-stone-300 bg-stone-50 p-3">
          <div className="mb-2 flex justify-end gap-3 text-xs font-semibold">
            <button type="button" onClick={() => move(i, -1)} className="text-stone-600 hover:text-stone-900">Up</button>
            <button type="button" onClick={() => move(i, 1)} className="text-stone-600 hover:text-stone-900">Down</button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-red-700 hover:underline">Remove</button>
          </div>
          {node.t === 'rows' ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {node.cols.map((c, ci) => (
                <label key={c} className="block">
                  <span className="text-sm font-semibold">{c === 'Icon name' ? 'Icon (built-in SVG)' : c}</span>
                  {c === 'Icon name' ? (
                    <IconPicker
                      value={item[ci] ?? 'sparkle'}
                      onChange={(val) => set(i, node.cols.map((_, k) => (k === ci ? val : (item[k] ?? ''))))}
                    />
                  ) : (
                    <input className={box} value={node.cell && ci > 0 ? cellText(item[ci]) : (item[ci] ?? '')}
                      onChange={(e) => set(i, node.cols.map((_, k) => (k === ci ? (node.cell && ci > 0 ? cellValue(e.target.value) : e.target.value) : (item[k] ?? ''))))} />
                  )}
                </label>
              ))}
            </div>
          ) : (
            <Node node={{ t: 'obj', fields: node.fields }} value={item} onChange={(v) => set(i, v)} />
          )}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, clone(node.blank)])}
        className="justify-self-start rounded-md border-2 border-dashed border-forest-700 px-4 py-2 text-sm font-semibold text-forest-700">+ Add</button>
    </div>
  );
}

/** Drops blank lines and blank pairs before saving. */
function strip(node, v) {
  if (node.t === 'lines') return (v ?? []).map((x) => x.trim()).filter(Boolean);
  if (node.t === 'pairs') return (v ?? []).filter(([a, b]) => a || b);
  if (node.t === 'obj') return Object.fromEntries(node.fields.map((f) => [f.k, strip(f, v?.[f.k])]));
  if (node.t === 'list') return (v ?? []).map((item) => strip({ t: 'obj', fields: node.fields }, item));
  return v;
}

export function ContentEditor({ section }) {
  const { content, reload } = usePortfolio();
  const cfg = SECTIONS[section];
  const [draft, setDraft] = useState(() =>
    cfg.schema.t === 'obj' ? clone({ ...cfg.fallback, ...(content[section] ?? {}) }) : clone(content[section] ?? cfg.fallback),
  );
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMsg('');
    try {
      await api(`/api/admin/portfolio/content/${section}`, { method: 'PUT', body: { data: strip(cfg.schema, draft) } });
      reload();
      setMsg('Saved. The home page now shows this.');
    } catch (e) {
      setMsg(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    if (!window.confirm('Go back to the original text for this section?')) return;
    setBusy(true);
    try {
      await api(`/api/admin/portfolio/content/${section}`, { method: 'DELETE' });
      setDraft(clone(cfg.fallback));
      reload();
      setMsg('Restored the original.');
    } catch (e) {
      setMsg(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl rounded-lg border border-stone-300 bg-white p-6 text-stone-900">
      <h3 className="mb-4 text-xl font-bold">{cfg.title}</h3>
      <Node node={cfg.schema} value={draft} onChange={setDraft} />
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy} onClick={save} className="rounded-md bg-forest-700 px-6 py-2.5 font-semibold text-white hover:bg-forest-800 disabled:opacity-60">
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" disabled={busy} onClick={reset} className="rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50">Restore original</button>
        {msg && <span role="status" className="text-sm font-medium text-stone-700">{msg}</span>}
      </div>
    </div>
  );
}
