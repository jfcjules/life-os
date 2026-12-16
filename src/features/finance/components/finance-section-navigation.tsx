"use client";

export type FinanceView = "Summary" | "Details";

export function FinanceSectionNavigation({ section, activeView, onChange }: {
  section: "expenses" | "income" | "budget" | "goals";
  activeView: FinanceView;
  onChange: (view: FinanceView) => void;
}) {
  const labels = { expenses: "All expenses", income: "All income", budget: "All budgets", goals: "All goals" };
  return (
    <div aria-label={`${labels[section]} views`} role="tablist" className="inline-flex h-10 rounded-[var(--radius-action)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-1">
      {(["Summary", "Details"] as const).map((view) => (
        <button key={view} id={`${section}-${view.toLowerCase()}-tab`} type="button" role="tab"
          aria-controls={`${section}-${view.toLowerCase()}-panel`} aria-selected={activeView === view}
          className={`min-w-24 rounded-[calc(var(--radius-action)-5px)] px-3 text-[11px] font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-action-primary)] ${activeView === view ? "bg-[var(--surface-focal)] text-[var(--color-action-primary)]" : "text-[var(--text-muted)] hover:bg-[var(--surface-subtle)]"}`}
          onClick={() => onChange(view)}>
          {view === "Summary" ? "Summary" : labels[section]}
        </button>
      ))}
    </div>
  );
}
