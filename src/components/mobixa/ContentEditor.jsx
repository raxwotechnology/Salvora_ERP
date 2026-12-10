import { useState } from 'react';
import { api, errMsg } from '@/lib/client-api';
import {
  BOOKING,
  BRAND,
  COMPARE,
  HERO,
  PLANS,
  PRICING_PLAN_COUNT,
  RAXWO,
  ROLES,
  SERVICES,
  STACK,
  STATS,
  WHY_US,
  normalizePlan,
} from './portfolioData';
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
  services: {
    title: 'Salon services',
    fallback: SERVICES,
    schema: list(
      null,
      'Salon services (Hair Styling, Facial Treatment, Wedding Packages, etc.)',
      [
        text('id', 'Id (letters/dashes)'),
        text('name', 'Service name'),
        text('category', 'Category'),
        text('duration', 'Duration (e.g. 45 min)'),
        text('price', 'Price (optional — leave blank if configurable)'),
        area('description', 'Description'),
        bool('visible', 'Visible on public website'),
      ],
      { id: 'new-service', name: 'New salon service', category: 'Beauty Services', duration: '45 min', price: '', description: '', visible: true },
    ),
  },
  plans: {
    title: 'Pricing',
    fallback: PLANS,
    schema: { t: 'plans' },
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
    title: 'About & websites', fallback: RAXWO,
    schema: obj([
      area('about', 'About text'),
      rows('values', 'Mission / vision / promise', ['Icon name', 'Title', 'Text'], ['', '', '']),
      list(
        'websites',
        'Company websites (upload screenshots in Website screenshots tab)',
        [text('id', 'Website key (e.g. raxwo-lk, raxwo-net)'), text('name', 'Website name'), text('url', 'Website URL (https://...)'), bool('visible', 'Show on public website')],
        { id: 'company-site', name: 'Company Website', url: '', visible: true },
      ),
    ]),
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

const CURRENCY_SUGGESTIONS = ['LKR', 'USD', 'USDT', 'EUR', 'GBP'];
const BILLING_PERIOD_SUGGESTIONS = ['per month', 'per year', 'one-time', 'per branch / month'];

function makeBlankPlan(existingPlans) {
  const usedIds = new Set(existingPlans.map((p) => p.id));
  const template = PLANS.find((p) => !usedIds.has(p.id));
  let idx = existingPlans.length + 1;
  let id = template?.id ?? `plan-${idx}`;
  while (usedIds.has(id)) {
    idx += 1;
    id = `plan-${idx}`;
  }
  return {
    id,
    emoji: template?.emoji ?? 'scissors',
    name: template?.name ?? '',
    price: '',
    currency: template?.currency ?? 'LKR',
    billingPeriod: template?.billingPeriod ?? 'per month',
    description: template?.description ?? '',
    featuresText: (template?.features ?? []).join('\n'),
    popular: false,
    visible: true,
  };
}

function toEditablePlans(saved) {
  const source = Array.isArray(saved) && saved.length > 0 ? saved : PLANS;
  return source.map((plan, index) => {
    const p = normalizePlan(plan, index);
    return {
      id: p.id,
      emoji: p.emoji,
      name: p.name,
      price: p.price == null ? '' : String(p.price),
      currency: p.currency,
      billingPeriod: p.billingPeriod,
      description: p.description,
      featuresText: p.features.join('\n'),
      popular: Boolean(p.popular),
      visible: p.visible !== false,
    };
  });
}

function parsePlanPrice(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0) return Number.NaN;
  return n;
}

function validateEditablePlans(plans) {
  const fieldErrors = {};
  const messages = [];

  if (plans.length < PRICING_PLAN_COUNT) {
    messages.push(`Add all ${PRICING_PLAN_COUNT} pricing plans before saving (currently ${plans.length} of ${PRICING_PLAN_COUNT}).`);
  } else if (plans.length > PRICING_PLAN_COUNT) {
    messages.push(`Keep exactly ${PRICING_PLAN_COUNT} pricing plans before saving (currently ${plans.length}).`);
  }

  plans.forEach((plan, index) => {
    const label = plan.name.trim() ? `Plan ${index + 1} (${plan.name.trim()})` : `Plan ${index + 1}`;
    const err = {};
    if (!plan.name.trim()) err.name = 'Enter a plan name.';
    const parsedPrice = parsePlanPrice(plan.price);
    if (Number.isNaN(parsedPrice)) err.price = 'Enter a valid number (0 or higher), or leave blank for Contact for Pricing.';
    if (!plan.currency.trim()) err.currency = 'Enter a currency (e.g. LKR or USD).';
    if (!plan.billingPeriod.trim()) err.billingPeriod = 'Enter a billing period (e.g. per month).';
    if (!plan.description.trim()) err.description = 'Enter a short description.';
    const features = String(plan.featuresText ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
    if (features.length === 0) err.featuresText = 'Add at least one feature (one per line).';

    if (Object.keys(err).length > 0) {
      fieldErrors[index] = err;
      messages.push(`${label}: ${Object.values(err)[0]}`);
    }
  });

  return { fieldErrors, messages };
}

function serializeEditablePlans(plans) {
  const usedIds = new Set();
  return plans.map((plan, index) => {
    const name = plan.name.trim();
    const baseId =
      (plan.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')) ||
      `plan-${index + 1}`;
    let id = baseId.slice(0, 72);
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${baseId.slice(0, 68)}-${suffix++}`;
    }
    usedIds.add(id);
    const description = plan.description.trim();
    const parsedPrice = parsePlanPrice(plan.price);
    const price = parsedPrice === null || Number.isNaN(parsedPrice) ? null : parsedPrice;
    const currency = plan.currency.trim();
    return {
      id,
      emoji: plan.emoji?.trim() || 'scissors',
      name,
      price,
      currency,
      billingPeriod: plan.billingPeriod.trim(),
      description,
      for: description,
      lkr: price != null && currency.toUpperCase() === 'LKR' ? price : null,
      usd: price != null && (currency.toUpperCase() === 'USDT' || currency.toUpperCase() === 'USD') ? price : null,
      features: String(plan.featuresText ?? '').split('\n').map((x) => x.trim()).filter(Boolean),
      popular: Boolean(plan.popular),
      visible: plan.visible !== false,
    };
  });
}

function PricingEditor({ plans, onChange, fieldErrors }) {
  const missingCount = Math.max(0, PRICING_PLAN_COUNT - plans.length);
  const extraCount = Math.max(0, plans.length - PRICING_PLAN_COUNT);

  const updatePlan = (index, patch) => {
    onChange(plans.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const movePlan = (index, delta) => {
    const to = index + delta;
    if (to < 0 || to >= plans.length) return;
    const next = [...plans];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
  };

  const removePlan = (index) => {
    onChange(plans.filter((_, i) => i !== index));
  };

  const addMissingPlan = () => {
    if (plans.length >= PRICING_PLAN_COUNT) return;
    onChange([...plans, makeBlankPlan(plans)]);
  };

  const fieldClass = (hasError) =>
    `field mt-1 w-full min-w-0 ${hasError ? 'border-red-500 ring-1 ring-red-400 focus:border-red-600' : ''}`;

  return (
    <div className="space-y-4">
      <datalist id="pricing-currency-options">
        {CURRENCY_SUGGESTIONS.map((c) => <option key={c} value={c} />)}
      </datalist>
      <datalist id="pricing-period-options">
        {BILLING_PERIOD_SUGGESTIONS.map((p) => <option key={p} value={p} />)}
      </datalist>

      <div className="rounded-md border border-stone-200 bg-stone-50 p-3 text-sm text-stone-700">
        Edit all <strong>{PRICING_PLAN_COUNT}</strong> public pricing cards below. Every plan must have a valid price before saving.
      </div>

      {missingCount > 0 && (
        <div role="status" className="flex flex-col gap-3 rounded-md border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between">
          <p>
            This record currently has <strong>{plans.length} of {PRICING_PLAN_COUNT}</strong> pricing plans. Add {missingCount} more {missingCount === 1 ? 'plan' : 'plans'} to complete all four public pricing cards. Existing plans are preserved.
          </p>
          <button
            type="button"
            onClick={addMissingPlan}
            className="min-h-[44px] shrink-0 rounded-md bg-forest-700 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-800"
          >
            + Add missing plan ({plans.length}/{PRICING_PLAN_COUNT})
          </button>
        </div>
      )}

      {extraCount > 0 && (
        <div role="alert" className="rounded-md border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950">
          This record has {plans.length} plans. Remove {extraCount} {extraCount === 1 ? 'plan' : 'plans'} so exactly {PRICING_PLAN_COUNT} public pricing cards remain.
        </div>
      )}

      <div className="grid gap-4">
        {plans.map((plan, index) => {
          const err = fieldErrors[index] ?? {};
          return (
            <div key={`${plan.id}-${index}`} className="rounded-lg border border-stone-300 bg-stone-50/80 p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-forest-700 px-2.5 py-0.5 text-xs font-bold text-white">
                    Plan {index + 1} of {PRICING_PLAN_COUNT}
                  </span>
                  {plan.name.trim() && <span className="text-sm font-semibold text-stone-900">{plan.name.trim()}</span>}
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => movePlan(index, -1)}
                    className="min-h-[36px] rounded border border-stone-300 bg-white px-2.5 py-1 text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    disabled={index === plans.length - 1}
                    onClick={() => movePlan(index, 1)}
                    className="min-h-[36px] rounded border border-stone-300 bg-white px-2.5 py-1 text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                  >
                    Down
                  </button>
                  {plans.length > PRICING_PLAN_COUNT && (
                    <button
                      type="button"
                      onClick={() => removePlan(index)}
                      className="min-h-[36px] rounded border border-red-200 bg-white px-2.5 py-1 text-red-700 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <label className="block min-w-0">
                    <span className="text-sm font-semibold">Plan name</span>
                    <input
                      type="text"
                      name={`plan-${index}-name`}
                      value={plan.name}
                      onChange={(e) => updatePlan(index, { name: e.target.value })}
                      placeholder="e.g. Starter"
                      className={fieldClass(err.name)}
                    />
                    {err.name && <span className="mt-1 block text-xs font-medium text-red-700">{err.name}</span>}
                  </label>

                  <label className="block min-w-0">
                    <span className="text-sm font-semibold">Icon</span>
                    <IconPicker value={plan.emoji} onChange={(val) => updatePlan(index, { emoji: val })} />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <label className="block min-w-0">
                    <span className="text-sm font-semibold">Price</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      name={`plan-${index}-price`}
                      value={plan.price}
                      onChange={(e) => updatePlan(index, { price: e.target.value })}
                      placeholder="Enter approved price"
                      className={fieldClass(err.price)}
                    />
                    {err.price && <span className="mt-1 block text-xs font-medium text-red-700">{err.price}</span>}
                  </label>

                  <label className="block min-w-0">
                    <span className="text-sm font-semibold">Currency</span>
                    <input
                      type="text"
                      list="pricing-currency-options"
                      name={`plan-${index}-currency`}
                      value={plan.currency}
                      onChange={(e) => updatePlan(index, { currency: e.target.value })}
                      placeholder="e.g. LKR or USD"
                      className={fieldClass(err.currency)}
                    />
                    {err.currency && <span className="mt-1 block text-xs font-medium text-red-700">{err.currency}</span>}
                  </label>

                  <label className="block min-w-0">
                    <span className="text-sm font-semibold">Billing period</span>
                    <input
                      type="text"
                      list="pricing-period-options"
                      name={`plan-${index}-billingPeriod`}
                      value={plan.billingPeriod}
                      onChange={(e) => updatePlan(index, { billingPeriod: e.target.value })}
                      placeholder="e.g. per month"
                      className={fieldClass(err.billingPeriod)}
                    />
                    {err.billingPeriod && <span className="mt-1 block text-xs font-medium text-red-700">{err.billingPeriod}</span>}
                  </label>
                </div>

                <label className="block min-w-0">
                  <span className="text-sm font-semibold">Description</span>
                  <textarea
                    rows={2}
                    name={`plan-${index}-description`}
                    value={plan.description}
                    onChange={(e) => updatePlan(index, { description: e.target.value })}
                    placeholder="Short summary of who this plan is for"
                    className={fieldClass(err.description)}
                  />
                  {err.description && <span className="mt-1 block text-xs font-medium text-red-700">{err.description}</span>}
                </label>

                <label className="block min-w-0">
                  <span className="text-sm font-semibold">Features (one per line)</span>
                  <textarea
                    rows={4}
                    name={`plan-${index}-features`}
                    value={plan.featuresText}
                    onChange={(e) => updatePlan(index, { featuresText: e.target.value })}
                    placeholder="One feature per line"
                    className={fieldClass(err.featuresText)}
                  />
                  {err.featuresText && <span className="mt-1 block text-xs font-medium text-red-700">{err.featuresText}</span>}
                </label>

                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(plan.popular)}
                      onChange={(e) => updatePlan(index, { popular: e.target.checked })}
                      className="h-4 w-4 accent-forest-700"
                    />
                    Mark as most popular
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={plan.visible !== false}
                      onChange={(e) => updatePlan(index, { visible: e.target.checked })}
                      className="h-4 w-4 accent-forest-700"
                    />
                    Published
                  </label>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {missingCount > 0 && (
        <button
          type="button"
          onClick={addMissingPlan}
          className="min-h-[44px] w-full rounded-md border-2 border-dashed border-forest-700 px-4 py-2.5 text-sm font-semibold text-forest-700 hover:bg-forest-50 sm:w-auto"
        >
          + Add missing plan ({plans.length}/{PRICING_PLAN_COUNT})
        </button>
      )}
    </div>
  );
}

export function ContentEditor({ section }) {
  const { content, reload } = usePortfolio();
  const cfg = SECTIONS[section];
  const isPlans = cfg.schema.t === 'plans';
  const [draft, setDraft] = useState(() =>
    isPlans
      ? toEditablePlans(content[section])
      : cfg.schema.t === 'obj'
        ? clone({ ...cfg.fallback, ...(content[section] ?? {}) })
        : clone(content[section] ?? cfg.fallback),
  );
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [planFieldErrors, setPlanFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function save() {
    setMsg('');
    setErrorMsg('');

    let payload;
    if (isPlans) {
      const { fieldErrors, messages } = validateEditablePlans(draft);
      setPlanFieldErrors(fieldErrors);
      if (messages.length > 0) {
        setErrorMsg(messages.join(' '));
        return;
      }
      payload = serializeEditablePlans(draft);
    } else {
      payload = strip(cfg.schema, draft);
    }

    setBusy(true);
    try {
      await api(`/api/admin/portfolio/content/${section}`, { method: 'PUT', body: { data: payload } });
      await reload();
      setPlanFieldErrors({});
      setMsg(
        isPlans
          ? 'Saved all 4 pricing plans. Refresh the public Pricing section to view the updates.'
          : 'Saved. The home page now shows this.',
      );
    } catch (e) {
      setErrorMsg(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    if (!window.confirm('Go back to the original text for this section?')) return;
    setBusy(true);
    setMsg('');
    setErrorMsg('');
    try {
      await api(`/api/admin/portfolio/content/${section}`, { method: 'DELETE' });
      setDraft(isPlans ? toEditablePlans(cfg.fallback) : clone(cfg.fallback));
      setPlanFieldErrors({});
      await reload();
      setMsg('Restored the original.');
    } catch (e) {
      setErrorMsg(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`${isPlans ? 'max-w-3xl' : 'max-w-2xl'} w-full rounded-lg border border-stone-300 bg-white p-4 text-stone-900 sm:p-6`}>
      <h3 className="mb-4 text-xl font-bold">{cfg.title}</h3>
      {isPlans ? (
        <PricingEditor
          plans={draft}
          onChange={(next) => {
            setDraft(next);
            if (errorMsg) setErrorMsg('');
            if (Object.keys(planFieldErrors).length > 0) setPlanFieldErrors({});
          }}
          fieldErrors={planFieldErrors}
        />
      ) : (
        <Node node={cfg.schema} value={draft} onChange={setDraft} />
      )}
      {errorMsg && (
        <div role="alert" className="mt-5 rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
          {errorMsg}
        </div>
      )}
      {msg && (
        <div role="status" className="mt-5 rounded-md border border-forest-300 bg-forest-50 px-3.5 py-2.5 text-sm font-medium text-forest-900">
          {msg}
        </div>
      )}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="button" disabled={busy} onClick={save} className="min-h-[44px] rounded-md bg-forest-700 px-6 py-2.5 font-semibold text-white hover:bg-forest-800 disabled:opacity-60">
          {busy ? 'Saving…' : isPlans ? 'Save pricing plans' : 'Save'}
        </button>
        <button type="button" disabled={busy} onClick={reset} className="min-h-[44px] rounded-md border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50">
          Restore original
        </button>
      </div>
    </div>
  );
}
