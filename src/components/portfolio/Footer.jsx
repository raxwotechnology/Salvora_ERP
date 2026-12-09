export function Footer({ title, ownerName }) {
  return (
    <footer className="border-t border-ink-700">
      <div className="container-page flex flex-col items-center justify-between gap-3 py-8 text-sm text-mist-400 sm:flex-row">
        <p>
          © {new Date().getFullYear()} <a href="https://raxwo.net/" target="_blank" rel="noopener noreferrer" className="hover:text-brand-soft">Raxwo (Pvt) LTD</a>. {title}. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <a href="/admin/login" aria-label="Login" title="Login" className="hover:text-brand-soft">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </a>
          <a href="#top" className="hover:text-brand-soft">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
