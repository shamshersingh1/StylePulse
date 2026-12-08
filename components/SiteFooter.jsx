export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-muted)]/60 py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:px-6">
        <p>
          <span className="font-medium text-[var(--ink)]">StylePulse MVP</span> — AI outfit
          analysis &amp; demo wardrobe discovery.
        </p>
        <p>
          All catalogue items are invented Demo pieces priced in INR. Photos are never stored on our servers.
        </p>
      </div>
    </footer>
  );
}
