import { useState } from "react";
import { Button } from "@/components/design-system";

import type { Expense, Goal } from "../types";
import { GoalRow } from "./goal-row";
import { MultiSelectControl } from "./multi-select-control";

export function GoalList({
  expenses,
  goals,
  selectedGoalIds,
  onAddSavingForPlannedItem,
  onAddGoal,
  onClearSelection,
  onSelectGoal,
}: {
  expenses: Expense[];
  goals: Goal[];
  selectedGoalIds: string[];
  onAddSavingForPlannedItem: (goalId: string, plannedItemId: string) => void;
  onAddGoal: () => void;
  onClearSelection: () => void;
  onSelectGoal: (goalId: string, additive: boolean) => void;
}) {
  const [multiSelect, setMultiSelect] = useState(false);
  return (
    <section className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 max-sm:p-4">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">Your goals</h2>
        <div className="flex items-center gap-4">
          {selectedGoalIds.length > 0 ? <button type="button" className="text-[11px] text-[var(--color-action-primary)] underline underline-offset-4" onClick={onClearSelection}>Clear selection</button> : null}
          <span className="text-[10px] text-[var(--text-muted)]">{goals.length} {goals.length === 1 ? "goal" : "goals"}</span>
        </div>
      </div>

      {goals.length > 0 ? <div className="mt-4"><MultiSelectControl active={multiSelect} onChange={() => setMultiSelect((current) => !current)} /></div> : null}

      {goals.length > 0 ? (
        <div className="mt-5 space-y-3">
          {goals.map((goal) => (
            <GoalRow
              key={goal.id}
              expenses={expenses}
              goal={goal}
              isSelected={selectedGoalIds.includes(goal.id)}
              onAddSavingForPlannedItem={onAddSavingForPlannedItem}
              onSelect={(event) => onSelectGoal(goal.id, multiSelect || event.ctrlKey)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-[var(--radius-md)] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5">
          <p className="text-[13px] font-medium leading-5">No goals yet.</p>
          <p className="mt-2 text-[11px] leading-5 text-[var(--text-muted)]">
            Create a goal for savings, planned purchases, or special funding.
          </p>
          <div className="mt-5">
            <Button variant="secondary" onClick={onAddGoal}>
              Add goal
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
