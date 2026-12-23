"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell, Button, Card, Panel } from "@/components/design-system";

const scenarios = [
  { label: "First list", title: "Your next shopping run starts here", copy: "Create a list for your personal groceries. Add the things you need whenever they come to mind.", action: "Add list", status: "Active", list: false },
  { label: "No active lists", title: "No active shopping lists", copy: "Start a new list when you are ready for your next shopping run. Your completed and archived lists are still available.", action: "Add list", status: "Active", list: false },
  { label: "No completed lists", title: "No completed shopping runs yet", copy: "When you confirm a shopping run as complete, you will find it here with its items and total.", action: "View active lists", status: "Completed", list: false },
  { label: "No archived lists", title: "Nothing archived yet", copy: "Lists you archive will appear here, keeping your everyday shopping view clear.", action: "View active lists", status: "Archived", list: false },
  { label: "Empty list", title: "What do you need to pick up?", copy: "Add the first item to Weekly restock. A name is enough; quantity, category, store and tag can come later.", action: "Add item", status: "Active", list: true },
  { label: "No tag matches", title: "No items tagged Almost finished", copy: "Your list still has items. Clear this filter to see everything on your shopping list.", action: "Clear filter", status: "Active", list: true },
] as const;

export default function GroceryEmptyStatesPage() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [filterCleared, setFilterCleared] = useState(false);
  const scenario = scenarios[scenarioIndex];

  function selectScenario(index: number) {
    setScenarioIndex(index);
    setFilterCleared(false);
  }

  return (
    <AppShell activeItem="Groceries">
      <div className="space-y-8">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-content)] p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium">Groceries · Desktop design review</p>
            <Link className="text-xs underline underline-offset-4" href="/groceries">Back to Groceries</Link>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">Choose an empty state to review its copy and placement. Creation buttons are visual references for the approved modal flows.</p>
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Empty state scenarios">
            {scenarios.map((item, index) => (
              <Button key={item.label} variant={index === scenarioIndex ? "primary" : "ghost"} aria-pressed={index === scenarioIndex} onClick={() => selectScenario(index)}>{item.label}</Button>
            ))}
          </div>
        </div>

        <header>
          <p className="text-xs text-[var(--text-muted)]">Life OS</p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-[52px] font-medium leading-tight">Groceries</h1>
          <p className="mt-4 text-[13px] text-[var(--text-muted)]">Plan the next shopping run, one list at a time.</p>
        </header>

        {scenario.list && (
          <div className="grid grid-cols-4 gap-4">
            {[["Current list", "Weekly restock"], ["Still needed", scenarioIndex === 5 ? "3 items" : "0 items"], ["Picked up", "0 done"], ["Shopping total", "No total"]].map(([label, value]) => (
              <Card key={label}><p className="text-xs text-[var(--text-muted)]">{label}</p><p className="mt-4 text-2xl font-medium">{value}</p></Card>
            ))}
          </div>
        )}

        <div className="grid grid-cols-[260px_minmax(0,1fr)] gap-6">
          <Panel className="h-fit">
            <h2 className="text-[15px] font-medium">Lists</h2>
            <div className="mt-5 grid rounded-[var(--radius-md)] bg-[var(--background-page)] p-1" aria-label="Grocery list status">
              {["Active", "Completed", "Archived"].map((status, index) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={scenario.status === status}
                  onClick={() => selectScenario(index === 0 ? 1 : index + 1)}
                  className={`min-h-10 rounded-[var(--radius-action)] px-4 text-[11px] transition ${
                    scenario.status === status
                      ? "bg-[var(--surface-raised)] font-medium text-[var(--text-primary)] shadow-[var(--shadow-surface)]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            {scenario.list ? (
              <div className="mt-5 rounded-[var(--radius-md)] border border-[var(--action-hover-border)] bg-[var(--surface-raised)] p-4">
                <h3 className="text-[13px] font-medium">Weekly restock</h3>
                <p className="mt-2 text-xs text-[var(--text-muted)]">{scenarioIndex === 5 ? "3 still needed" : "No items yet"}</p>
              </div>
            ) : <p className="py-8 text-center text-xs text-[var(--text-muted)]">No {scenario.status.toLowerCase()} lists</p>}
          </Panel>

          <Panel>
            <div className="border-b border-[var(--border-subtle)] pb-5">
              <h2 className="text-xl font-medium">{scenario.list ? "Weekly restock" : "Your shopping lists"}</h2>
              <p className="mt-2 text-xs text-[var(--text-muted)]">{scenario.list ? "Active shopping run" : "Personal groceries"}</p>
            </div>
            <div aria-live="polite" className="grid min-h-[380px] place-items-center py-12 text-center">
              {filterCleared ? (
                <div className="w-full space-y-3 text-left">
                  <h3 className="mb-5 text-sm font-medium">All items · 3 still needed</h3>
                  {["Apples", "Milk", "Bread"].map(name => <div key={name} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 text-sm">{name}</div>)}
                </div>
              ) : (
                <div className="max-w-[400px]">
                  <div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl bg-[var(--color-action-secondary)]" aria-hidden="true">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 7h14l-1 14H6L5 7Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2M9 13h6"/></svg>
                  </div>
                  <h3 className="text-[23px] font-medium leading-8">{scenario.title}</h3>
                  <p className="mt-3 text-[13px] leading-6 text-[var(--text-muted)]">{scenario.copy}</p>
                  <div className="mt-6">
                    {scenario.action === "Clear filter" ? <Button onClick={() => setFilterCleared(true)}>Clear filter</Button> : scenario.action === "View active lists" ? <Button variant="secondary" onClick={() => selectScenario(1)}>View active lists</Button> : <span className="inline-flex min-h-11 items-center rounded-[var(--radius-action)] bg-[var(--color-action-primary)] px-5 text-xs font-medium text-[var(--text-on-action-primary)] shadow-[var(--shadow-action)]">{scenario.action}</span>}
                  </div>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}
