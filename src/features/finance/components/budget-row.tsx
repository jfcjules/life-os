import type { MouseEvent } from "react";
import type { Budget } from "../types";
import {
  calculateBudgetPlannedAmount,
  formatBudgetPeriod,
  formatCurrency,
  getBudgetConcepts,
} from "../utils";

export function BudgetRow({
  budget,
  isSelected,
  onSelect,
}: {
  budget: Budget;
  isSelected: boolean;
  onSelect: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const concepts = getBudgetConcepts(budget);
  const plannedAmount = calculateBudgetPlannedAmount(budget);

  return (
    <button
      type="button"
      className={`grid min-h-[92px] w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-4 rounded-[var(--radius-action)] px-4 py-5 text-left transition max-sm:grid-cols-1 ${
        isSelected
          ? "bg-[var(--surface-focal)]"
          : "hover:bg-[var(--surface-subtle)]"
      }`}
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      <span className="min-w-0">
        <span className="block min-w-0 text-[14px] font-medium leading-5">
          {budget.name}
        </span>
        <span className="mt-2 block text-[11px] leading-5 text-[var(--text-muted)]">
          {formatBudgetPeriod(budget)}
        </span>
      </span>

      <span className="grid justify-items-end gap-2 max-sm:justify-items-start">
        <span className="rounded-full bg-[var(--accent-green-muted)] px-3 py-1 text-[10px] leading-4 text-[var(--text-primary)]">
          {budget.period}
        </span>
        <span className="text-[12px] font-medium leading-5 text-[var(--text-primary)]">
          {concepts.length > 0
            ? formatCurrency(plannedAmount)
            : "No planned amount"}
        </span>
      </span>
    </button>
  );
}
