import { useRef, useState } from "react";
import { api, errMsg } from "@/lib/client-api";
import { Card, Field, PageHeader, Spinner } from "./ui";
import { Sortable } from "./Sortable";
import { useToast } from "./Toast";
let uid = 0;
const key = (a) => a.map((x) => ({ ...x, _k: ++uid }));
const strip = (a) => a.map(({ _k, ...rest }) => rest);
export function ProjectEditor({ initial }) {
  const toast = useToast();
  const [p, setP] = useState({
    title: initial.title,
    subtitle: initial.subtitle,
    eyebrow: initial.eyebrow,
    summary: initial.summary,
    overviewHeading: initial.overviewHeading,
    overview: initial.overview,
    liveUrl: initial.liveUrl,
  });
  const [facts, setFacts] = useState(() => key(initial.facts));
  const [features, setFeatures] = useState(() => key(initial.features));
  const [techs, setTechs] = useState(initial.technologies);
  const [outcomes, setOutcomes] = useState(() => key(initial.outcomes));
  const [resp, setResp] = useState(() => initial.responsibilities.map((text) => ({ _k: ++uid, text })));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [tName, setTName] = useState("");
  const [tCat, setTCat] = useState("Frontend");
  const dirty = useRef(false);
  const touch = () => {
    dirty.current = true;
  };
  const set = (k, v) => {
    touch();
    setP((s) => ({ ...s, [k]: v }));
  };
  function addTech() {
    const n = tName.trim();
    if (!n) return;
    if (techs.some((t) => t.name.toLowerCase() === n.toLowerCase()))
      return toast("error", `${n} is already listed`);
    touch();
    setTechs((t) => [...t, { name: n, category: tCat.trim() || "Other" }]);
    setTName("");
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const body = {
        ...p,
        facts: strip(facts).filter((f) => f.label.trim()),
        features: strip(features),
        technologies: techs,
        responsibilities: resp.map((r) => r.text.trim()).filter(Boolean),
        outcomes: strip(outcomes),
      };
      await api("/api/admin/projects/salvora", { method: "PATCH", body });
      dirty.current = false;
      toast("success", "Project content saved and published");
    } catch (e2) {
      setErr(errMsg(e2));
      toast("error", errMsg(e2));
    } finally {
      setBusy(false);
    }
  }
  const cats = Array.from(new Set(techs.map((t) => t.category)));
  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      <PageHeader
        title="Project content"
        subtitle="The text shown on your public portfolio."
        action={
          <button className="btn-admin" disabled={busy}>
            {busy ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              "Save changes"
            )}
          </button>
        }
      />

      <Card title="Hero">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project title" htmlFor="t">
            <input
              id="t"
              required
              className="field"
              maxLength={120}
              value={p.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </Field>
          <Field label="Live website URL" htmlFor="u">
            <input
              id="u"
              className="field"
              placeholder="https://…"
              value={p.liveUrl}
              onChange={(e) => set("liveUrl", e.target.value)}
            />
          </Field>
          <Field label="Eyebrow" htmlFor="e">
            <input
              id="e"
              className="field"
              maxLength={120}
              value={p.eyebrow}
              onChange={(e) => set("eyebrow", e.target.value)}
            />
          </Field>
          <Field label="Subtitle" htmlFor="s">
            <input
              id="s"
              className="field"
              maxLength={160}
              value={p.subtitle}
              onChange={(e) => set("subtitle", e.target.value)}
            />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Short summary" htmlFor="sum" hint={`${p.summary.length}/400`}>
            <textarea
              id="sum"
              rows={3}
              className="field"
              maxLength={400}
              value={p.summary}
              onChange={(e) => set("summary", e.target.value)}
            />
          </Field>
        </div>
      </Card>

      <Card title="Overview">
        <div className="flex flex-col gap-4">
          <Field label="Heading" htmlFor="oh">
            <input
              id="oh"
              className="field"
              maxLength={160}
              value={p.overviewHeading}
              onChange={(e) => set("overviewHeading", e.target.value)}
            />
          </Field>
          <Field label="Description" htmlFor="o" hint={`${p.overview.length}/2000`}>
            <textarea
              id="o"
              rows={5}
              className="field"
              maxLength={2000}
              value={p.overview}
              onChange={(e) => set("overview", e.target.value)}
            />
          </Field>
        </div>
        <h3 className="mb-2 mt-6 text-sm font-semibold text-stone-700">Quick facts (max 8)</h3>
        <ul className="flex flex-col gap-2">
          {facts.map((f, i) => (
            <li key={f._k} className="grid gap-2 sm:grid-cols-[200px_1fr_auto]">
              <input
                aria-label="Label"
                className="field"
                placeholder="Role"
                maxLength={40}
                value={f.label}
                onChange={(e) => {
                  touch();
                  setFacts(facts.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)));
                }}
              />
              <input
                aria-label="Value"
                className="field"
                placeholder="Full-stack developer"
                maxLength={160}
                value={f.value}
                onChange={(e) => {
                  touch();
                  setFacts(facts.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)));
                }}
              />
              <button
                type="button"
                className="btn-admin-danger"
                onClick={() => {
                  touch();
                  setFacts(facts.filter((_, j) => j !== i));
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {facts.length < 8 && (
          <button
            type="button"
            className="btn-admin-ghost mt-3"
            onClick={() => {
              touch();
              setFacts([...facts, { _k: ++uid, label: "", value: "" }]);
            }}
          >
            Add fact
          </button>
        )}
      </Card>

      <Card
        title="Key features"
        action={<span className="text-sm text-stone-500">{features.length}/24 · drag to reorder</span>}
      >
        <Sortable
          items={features}
          getId={(f) => String(f._k)}
          onReorder={(n) => {
            touch();
            setFeatures(n);
          }}
          className="flex flex-col gap-3"
          render={(f, handle) => {
            const i = features.findIndex((x) => x._k === f._k);
            const upd = (patch) => {
              touch();
              setFeatures(features.map((x) => (x._k === f._k ? { ...x, ...patch } : x)));
            };
            return (
              <div className="flex items-start gap-2 rounded-md border border-stone-200 bg-white p-3">
                {handle}
                <div className="grid flex-1 gap-2">
                  <input
                    aria-label={`Feature ${i + 1} title`}
                    className="field"
                    placeholder="Title"
                    maxLength={80}
                    value={f.title}
                    onChange={(e) => upd({ title: e.target.value })}
                  />
                  <textarea
                    aria-label={`Feature ${i + 1} description`}
                    rows={2}
                    className="field"
                    placeholder="Description"
                    maxLength={240}
                    value={f.description}
                    onChange={(e) => upd({ description: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  className="btn-admin-danger"
                  onClick={() => {
                    touch();
                    setFeatures(features.filter((x) => x._k !== f._k));
                  }}
                >
                  Remove
                </button>
              </div>
            );
          }}
        />
        {features.length < 24 && (
          <button
            type="button"
            className="btn-admin-ghost mt-3"
            onClick={() => {
              touch();
              setFeatures([...features, { _k: ++uid, title: "", description: "" }]);
            }}
          >
            Add feature
          </button>
        )}
      </Card>

      <Card title="Tech stack">
        {cats.map((c) => (
          <div key={c} className="mb-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{c}</p>
            <ul className="flex flex-wrap gap-2">
              {techs
                .filter((t) => t.category === c)
                .map((t) => (
                  <li
                    key={t.name}
                    className="flex items-center gap-1 rounded-full bg-brand/10 py-1 pl-3 pr-1 text-sm font-medium text-brand-dark"
                  >
                    {t.name}
                    <button
                      type="button"
                      aria-label={`Remove ${t.name}`}
                      className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-brand/15"
                      onClick={() => {
                        touch();
                        setTechs(techs.filter((x) => x.name !== t.name));
                      }}
                    >
                      ×
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        <div className="grid gap-2 sm:grid-cols-[1fr_200px_auto]">
          <input
            aria-label="Technology name"
            className="field"
            placeholder="e.g. Redis"
            maxLength={40}
            value={tName}
            onChange={(e) => setTName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTech();
              }
            }}
          />
          <input
            aria-label="Category"
            list="tech-cats"
            className="field"
            maxLength={40}
            value={tCat}
            onChange={(e) => setTCat(e.target.value)}
          />
          <datalist id="tech-cats">
            {cats.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <button type="button" className="btn-admin-ghost" onClick={addTech}>
            Add
          </button>
        </div>
      </Card>

      <Card title="My contribution">
        <ul className="flex flex-col gap-2">
          {resp.map((r, i) => (
            <li key={r._k} className="flex gap-2">
              <input
                aria-label={`Contribution ${i + 1}`}
                className="field"
                maxLength={160}
                value={r.text}
                onChange={(e) => {
                  touch();
                  setResp(resp.map((x) => (x._k === r._k ? { ...x, text: e.target.value } : x)));
                }}
              />
              <button
                type="button"
                className="btn-admin-danger"
                onClick={() => {
                  touch();
                  setResp(resp.filter((x) => x._k !== r._k));
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {resp.length < 20 && (
          <button
            type="button"
            className="btn-admin-ghost mt-3"
            onClick={() => {
              touch();
              setResp([...resp, { _k: ++uid, text: "" }]);
            }}
          >
            Add item
          </button>
        )}
      </Card>

      <Card title="Results (optional)">
        <p className="mb-3 text-sm text-stone-500">
          Only add real outcomes. The section stays hidden while this list is empty.
        </p>
        <ul className="flex flex-col gap-3">
          {outcomes.map((o, i) => (
            <li
              key={o._k}
              className="grid gap-2 rounded-md border border-stone-200 p-3 sm:grid-cols-[1fr_2fr_auto]"
            >
              <input
                aria-label={`Result ${i + 1} title`}
                className="field"
                placeholder="Title"
                maxLength={80}
                value={o.title}
                onChange={(e) => {
                  touch();
                  setOutcomes(outcomes.map((x) => (x._k === o._k ? { ...x, title: e.target.value } : x)));
                }}
              />
              <input
                aria-label={`Result ${i + 1} description`}
                className="field"
                placeholder="Description"
                maxLength={240}
                value={o.description}
                onChange={(e) => {
                  touch();
                  setOutcomes(
                    outcomes.map((x) => (x._k === o._k ? { ...x, description: e.target.value } : x)),
                  );
                }}
              />
              <button
                type="button"
                className="btn-admin-danger"
                onClick={() => {
                  touch();
                  setOutcomes(outcomes.filter((x) => x._k !== o._k));
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {outcomes.length < 8 && (
          <button
            type="button"
            className="btn-admin-ghost mt-3"
            onClick={() => {
              touch();
              setOutcomes([...outcomes, { _k: ++uid, title: "", description: "" }]);
            }}
          >
            Add result
          </button>
        )}
      </Card>

      {err && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {err}
        </p>
      )}
      <div>
        <button className="btn-admin" disabled={busy}>
          {busy ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Save changes"
          )}
        </button>
      </div>
    </form>
  );
}
