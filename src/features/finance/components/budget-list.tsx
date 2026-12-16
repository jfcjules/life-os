import { useState } from "react";
import { Button } from "@/components/design-system";

import type { Budget } from "../types";
import { BudgetRow } from "./budget-row";
import { MultiSelectControl } from "./multi-select-control";

export function BudgetList({
  budgets,
  selectedBudgetIds,
  onAddBudget,
  onClearSelection,
  onSelectBudget,
}: {
  budgets: Budget[];
  selectedBudgetIds: string[];
  onAddBudget: () => void;
  onClearSelection: () => void;
  onSelectBudget: (budgetId: string, additive: boolean) => void;
}) {
  const [multiSelect, setMultiSelect] = useState(false);
  return (
    <section className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 max-sm:p-4">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">Your budgets</h2>
        <div className="flex items-center gap-4">
          {selectedBudgetIds.length > 0 ? <button type="button" className="text-[11px] text-[var(--color-action-primary)] underline underline-offset-4" onClick={onClearSelection}>Clear selection</button> : null}
          <span className="text-[10px] text-[var(--text-muted)]">{budgets.length} {budgets.length === 1 ? "budget" : "budgets"}</span>
        </div>
      </div>

      {budgets.length > 0 ? <div className="mt-4"><MultiSelectControl active={multiSelect} onChange={() => setMultiSelect((current) => !current)} /></div> : null}

      {budgets.length > 0 ? (
        <div className="mt-2 divide-y divide-[var(--border-subtle)]">
          {budgets.map((budget) => (
            <BudgetRow
              key={budget.id}
              budget={budget}
              isSelected={selectedBudgetIds.includes(budget.id)}
              onSelect={(event) => onSelectBudget(budget.id, multiSelect || event.ctrlKey)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-[var(--radius-md)] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5">
          <p className="text-[13px] font-medium leading-5">No budgets yet.</p>
          <div className="mt-5">
            <Button variant="secondary" onClick={onAddBudget}>
              Add budget
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
