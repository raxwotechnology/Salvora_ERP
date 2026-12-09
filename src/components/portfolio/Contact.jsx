import { Reveal } from "./Reveal";
function safeHref(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}
const input =
  "w-full rounded-xl border border-ink-600 bg-ink-900 px-4 py-3 text-[15px] text-mist-100 placeholder:text-mist-400 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30";
export function Contact({ settings, liveUrl }) {
  const email = settings.contactEmail;
  const links = settings.socialLinks
    .map((l) => ({ label: l.label, href: safeHref(l.url) }))
    .filter((l) => !!l.href);
  // No backend for messages: the form opens the visitor's mail app with everything filled in.
  function send(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Project enquiry from ${f.get("name")}`)}&body=${encodeURIComponent(body)}`;
  }
  return (
    <section id="contact" className="container-page scroll-mt-20 py-24">
      <Reveal>
        <div className="glass relative overflow-hidden p-6 sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand/25 blur-[110px]" aria-hidden="true" />
          <div className="relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div className="flex min-w-0 flex-col gap-5">
              <p className="eyebrow">Contact</p>
              <h2 className="h-section">Let&apos;s build together</h2>
              <p className="max-w-[440px] text-mist-400">
                Interested in a similar project{settings.ownerName ? `, or want to talk to ${settings.ownerName}` : ""}? Send a message and you will hear back soon.
              </p>
              <ul className="mt-2 flex flex-col gap-3">
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="flex items-center gap-4 rounded-xl border border-ink-700 p-4 transition-colors hover:border-brand">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand-soft" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-mist-400">Email</span>
                        <span className="block break-all font-medium">{email}</span>
                      </span>
                    </a>
                  </li>
                )}
                {liveUrl && (
                  <li>
                    <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-xl border border-ink-700 p-4 transition-colors hover:border-brand">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand-soft" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" /></svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-mist-400">Live site</span>
                        <span className="block font-medium">Visit product site</span>
                      </span>
                    </a>
                  </li>
                )}
              </ul>
              {links.length > 0 && (
                <ul className="flex flex-wrap gap-5 pt-2 font-mono text-[12px] uppercase tracking-[0.14em]">
                  {links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-mist-400 hover:text-brand-soft">{l.label} ↗</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {email && (
              <form onSubmit={send} className="relative flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm text-mist-200">
                    Name
                    <input name="name" required maxLength={80} autoComplete="name" className={input} placeholder="Your name" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm text-mist-200">
                    Email
                    <input name="email" type="email" required maxLength={120} autoComplete="email" className={input} placeholder="you@example.com" />
                  </label>
                </div>
                <label className="flex flex-col gap-1.5 text-sm text-mist-200">
                  Message
                  <textarea name="message" required rows={6} maxLength={2000} className={`${input} resize-y`} placeholder="Tell me about your project..." />
                </label>
                <button type="submit" className="btn-primary self-start">Send message →</button>
              </form>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
