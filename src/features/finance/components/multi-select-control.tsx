export function MultiSelectControl({ active, onChange }: { active: boolean; onChange: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-[11px] leading-5 text-[var(--text-muted)]">
      <button type="button" aria-pressed={active} onClick={onChange} className={`rounded-[var(--radius-action)] border px-3 py-2 font-medium ${active ? "border-[var(--color-action-primary)] bg-[var(--surface-focal)] text-[var(--color-action-primary)]" : "border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-muted)]"}`}>Select multiple</button>
      <span>Or hold Ctrl and click</span>
    </div>
  );
}
