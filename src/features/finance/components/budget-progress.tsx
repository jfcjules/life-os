import { formatCurrency } from "../utils";

type BudgetEntry = { id: string; name: string; planned: number; spent: number };

export function BudgetProgress({ entries }: { entries: BudgetEntry[] }) {
  return (
    <section aria-labelledby="budget-progress-title" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 sm:p-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">Budget overview</p>
      <h2 id="budget-progress-title" className="mt-2 font-[family-name:var(--font-display)] text-[28px] leading-tight text-[var(--text-primary)]">Budget vs. spent</h2>
      <div className="mt-7 space-y-6">
        {entries.map(({ id, name, planned, spent }) => {
          const percentage = planned > 0 ? (spent / planned) * 100 : null;
          const over = spent > planned;
          const width = percentage === null ? (spent > 0 ? 100 : 0) : Math.min(Math.max(percentage, 0), 100);
          const status = planned <= 0 ? (spent > 0 ? `${formatCurrency(spent)} spent with no planned amount` : "Add budget concepts to set a planned amount") : over ? `${formatCurrency(spent - planned)} over budget` : `${formatCurrency(planned - spent)} remaining`;
          return <div key={id}>
            <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="break-words text-[13px] font-medium">{name}</h3>{over ? <span className="rounded-full bg-[var(--accent-rose-muted)] px-3 py-1 text-[11px] font-medium text-[var(--color-semantic-expense)]">Over budget</span> : null}</div>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4 text-[11px] leading-5 text-[var(--text-muted)]"><p>Spent <span className="ml-1 text-[15px] font-medium text-[var(--text-primary)]">{formatCurrency(spent)}</span></p><p>Budget <span className="ml-1 text-[15px] font-medium text-[var(--text-primary)]">{formatCurrency(planned)}</span></p></div>
            <div className="mt-3 h-5 overflow-hidden rounded-full bg-[var(--surface-focal)]" role="progressbar" aria-label={`${name} budget spent`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(width)} aria-valuetext={`${formatCurrency(spent)} spent of ${formatCurrency(planned)} planned. ${status}.`}><div className={`h-full rounded-full ${over ? "bg-[var(--color-semantic-expense)]" : "bg-[var(--color-action-primary)]"}`} style={{ width: `${width}%` }} /></div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] leading-5"><span className="text-[var(--text-muted)]">{percentage === null ? "No planned amount" : `${Math.round(percentage)}% used`}</span><span className={over ? "font-medium text-[var(--color-semantic-expense)]" : "text-[var(--text-muted)]"}>{status}</span></div>
          </div>;
        })}
      </div>
    </section>
  );
}
