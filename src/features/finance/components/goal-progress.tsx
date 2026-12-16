import type { Expense, Goal } from "../types";
import { calculateGoalSummary, formatCurrency } from "../utils";

export function GoalProgress({ goals, allGoals, expenses }: { goals: Goal[]; allGoals: Goal[]; expenses: Expense[] }) {
  const targets = allGoals.filter((goal) => goal.goalAmount !== undefined && goal.goalAmount > 0);
  const entries = goals.length ? goals.map((goal) => ({ id: goal.id, name: goal.name, saved: calculateGoalSummary(goal, expenses).savedAmount, target: goal.goalAmount })) : [{ id: "all", name: "Goals with a target", saved: targets.reduce((total, goal) => total + calculateGoalSummary(goal, expenses).savedAmount, 0), target: targets.reduce((total, goal) => total + (goal.goalAmount ?? 0), 0) }];
  return (
    <section aria-labelledby="goal-progress-title" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 sm:p-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">Goals overview</p>
      <h2 id="goal-progress-title" className="mt-2 font-[family-name:var(--font-display)] text-[28px] leading-tight text-[var(--text-primary)]">Savings progress</h2>
      {!goals.length && allGoals.length > targets.length ? <p className="mt-2 text-[11px] leading-5 text-[var(--text-muted)]">The total includes goals with a target amount.</p> : null}
      <div className="mt-7 space-y-6">
        {entries.map(({ id, name, saved, target }) => {
          const percentage = target && target > 0 ? saved / target * 100 : null;
          const width = percentage === null ? 0 : Math.min(Math.max(percentage, 0), 100);
          const status = percentage === null ? "No target amount set" : saved > (target ?? 0) ? `${formatCurrency(saved - (target ?? 0))} above target` : saved === target ? "Target reached" : `${formatCurrency((target ?? 0) - saved)} remaining`;
          return <div key={id}>
            <h3 className="break-words text-[13px] font-medium">{name}</h3>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4 text-[11px] leading-5 text-[var(--text-muted)]"><p>Saved <span className="ml-1 text-[15px] font-medium text-[var(--text-primary)]">{formatCurrency(saved)}</span></p><p>Target <span className="ml-1 text-[15px] font-medium text-[var(--text-primary)]">{target && target > 0 ? formatCurrency(target) : "Not set"}</span></p></div>
            <div className="mt-3 h-5 overflow-hidden rounded-full bg-[var(--surface-focal)]" role="progressbar" aria-label={`${name} savings progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(width)} aria-valuetext={`${formatCurrency(saved)} saved. ${target && target > 0 ? `${formatCurrency(target)} target.` : "No target amount set."} ${status}.`}><div className="h-full rounded-full bg-[var(--color-action-primary)]" style={{ width: `${width}%` }} /></div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] leading-5 text-[var(--text-muted)]"><span>{percentage === null ? "No target amount" : `${Math.round(percentage)}% saved`}</span><span>{status}</span></div>
          </div>;
        })}
      </div>
    </section>
  );
}
