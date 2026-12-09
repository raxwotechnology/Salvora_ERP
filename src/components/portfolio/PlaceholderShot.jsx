/** A stylised browser window used wherever a real screenshot has not been uploaded yet. */
export function PlaceholderShot({ label, compact = false }) {
  return (
    <div
      role="img"
      aria-label={label ? `Placeholder for ${label}` : "Screenshot placeholder"}
      className="flex h-full w-full flex-col overflow-hidden rounded-[inherit] bg-ink-800"
    >
      <div className="flex gap-1.5 border-b border-ink-700 px-3 py-2.5">
        <span className="h-2 w-2 rounded-full bg-ink-600" />
        <span className="h-2 w-2 rounded-full bg-ink-600" />
        <span className="h-2 w-2 rounded-full bg-ink-600" />
      </div>
      <div className={`flex flex-1 flex-col ${compact ? "gap-2 p-3" : "gap-4 p-5"}`}>
        {!compact && <div className="h-3 w-2/5 rounded bg-ink-700" />}
        <div className="flex flex-1 flex-col justify-center gap-2.5 border border-ink-600 bg-ink-700 p-4">
          <div className="h-3.5 w-3/5 rounded bg-mist-100/40" />
          <div className="h-2.5 w-2/5 rounded bg-mist-100/20" />
          {!compact && <div className="mt-2 h-8 w-28 rounded-lg bg-brand" />}
        </div>
        <div className="grid h-1/4 min-h-[28px] grid-cols-3 gap-2">
          <div className="rounded-md bg-ink-700" />
          <div className="rounded-md bg-ink-700" />
          <div className="rounded-md bg-ink-700" />
        </div>
      </div>
    </div>
  );
}
