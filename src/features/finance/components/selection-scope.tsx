export function SelectionScope({ name, onClear }: { name: string; onClear: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3 text-[11px] leading-5 text-[var(--text-muted)]">
      <span>Showing totals for <strong className="font-medium text-[var(--text-primary)]">{name}</strong></span>
      <button type="button" onClick={onClear} className="font-medium text-[var(--color-action-primary)] underline underline-offset-4">Show all totals</button>
    </div>
  );
}
