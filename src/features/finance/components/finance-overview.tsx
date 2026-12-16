import type { Expense, FinancePeriod, Income } from "../types";
import { formatCurrency } from "../utils";
import { FinancePeriodSelector } from "./finance-period-selector";

type OverviewMetric = {
  label: string;
  amount: number;
  accent: string;
  note: string;
};

export function FinanceOverview({
  expenses,
  income,
  expenseTotal,
  incomeTotal,
  netSavings,
  period,
  rangeLabel,
  onChangePeriod,
  onMovePeriod,
}: {
  expenses: Expense[];
  income: Income[];
  expenseTotal: number;
  incomeTotal: number;
  netSavings: number;
  period: FinancePeriod;
  rangeLabel: string;
  onChangePeriod: (period: FinancePeriod) => void;
  onMovePeriod: (direction: -1 | 1) => void;
}) {
  const savingsRate = incomeTotal > 0 ? (netSavings / incomeTotal) * 100 : 0;
  const topExpenseCategory = getTopExpenseCategory(expenses);
  const isOverIncome = netSavings < 0;
  const allocationMetrics: OverviewMetric[] = isOverIncome
    ? [
        {
          label: "Income",
          amount: incomeTotal,
          accent: "var(--accent-green)",
          note: `${income.length} entries`,
        },
        {
          label: "Net gap",
          amount: Math.abs(netSavings),
          accent: "var(--color-action-primary)",
          note: "Over income",
        },
      ]
    : [
        {
          label: "Expenses",
          amount: expenseTotal,
          accent: "var(--accent-rose)",
          note: `${expenses.length} expenses`,
        },
        {
          label: "Net savings",
          amount: netSavings,
          accent: "var(--color-action-primary)",
          note: "Kept this period",
        },
      ];
  const pieBackground = createPieBackground(allocationMetrics);
  const savingsTone =
    netSavings > 0
      ? "Positive"
      : netSavings < 0
        ? "Needs attention"
        : "Break even";

  return (
    <div className="grid gap-8">
      <FinancePeriodSelector
        period={period}
        rangeLabel={rangeLabel}
        onChangePeriod={onChangePeriod}
        onMovePeriod={onMovePeriod}
      />
      <section
        aria-label="Finance overview period balance"
        className="min-w-0 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-focal)] p-5 max-sm:p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Period view
          </p>
          <p className="text-[11px] leading-4 text-[var(--text-muted)]">
            {income.length + expenses.length} records
          </p>
        </div>

        <div className="grid gap-6 py-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(320px,1.08fr)] xl:items-center">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Period balance
            </p>
            <h2
              className="mt-3 break-words font-[family-name:var(--font-display)] text-[44px] leading-none text-[var(--text-primary)] sm:text-[56px]"
            >
              {formatCurrency(netSavings)}
            </h2>
            <p className="mt-4 max-w-[420px] text-[13px] leading-6 text-[var(--text-muted)]">
              {createBalanceMessage(netSavings)}
            </p>

            <dl className="mt-6 grid divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <SummaryMetric
                label="Income"
                value={formatCurrency(incomeTotal)}
                detail={`${income.length} income entries`}
                accent="var(--accent-green)"
              />
              <SummaryMetric
                label="Expenses"
                value={formatCurrency(expenseTotal)}
                detail={`${expenses.length} expense entries`}
                accent="var(--accent-rose)"
              />
            </dl>
          </div>

          <figure className="grid gap-5 rounded-[var(--radius-md)] bg-[var(--surface-content-muted)] p-5 sm:grid-cols-[minmax(180px,0.72fr)_minmax(0,1fr)] sm:items-center">
            <div className="flex items-center justify-center">
            <div
              aria-label="Income, expenses, and balance allocation"
              role="img"
              className="grid aspect-square w-full max-w-[220px] place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--border-subtle)]"
              style={{ background: pieBackground }}
            >
              <div className="grid size-[48%] place-items-center rounded-full bg-[var(--surface-raised)] px-2 text-center shadow-[var(--shadow-surface)]">
                <span className="text-[10px] leading-4 text-[var(--text-muted)]">
                  {isOverIncome ? "Expenses" : "Income"}
                </span>
                <span className="text-[12px] font-medium leading-5">
                  {formatCurrency(isOverIncome ? expenseTotal : incomeTotal)}
                </span>
              </div>
            </div>
            </div>

            <figcaption className="min-w-0 content-center space-y-3">
              {allocationMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="flex min-h-14 items-center justify-between gap-4 border-b border-[var(--border-subtle)] py-3 last:border-b-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: metric.accent }}
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium leading-5">
                        {metric.label}
                      </p>
                      <p className="text-[10px] leading-4 text-[var(--text-muted)]">
                        {metric.note}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-[13px] font-medium leading-5">
                    {formatCurrency(
                      metric.label === "Net gap" ? -metric.amount : metric.amount,
                    )}
                  </p>
                </div>
              ))}
            </figcaption>
          </figure>
        </div>
      </section>

      <dl className="grid gap-6 md:grid-cols-3">
        <OverviewInsight
          label="Savings rate"
          value={`${Math.round(savingsRate)}%`}
          detail="Net savings divided by income for this period"
        />
        <OverviewInsight
          label="Largest expense group"
          value={topExpenseCategory?.category ?? "No expenses"}
          detail={
            topExpenseCategory
              ? `${formatCurrency(topExpenseCategory.amount)} spent`
              : "Add expenses to see the main pressure point"
          }
        />
        <OverviewInsight
          label="Period status"
          value={savingsTone}
          detail={createBalanceMessage(netSavings)}
        />
      </dl>
    </div>
  );
}

function SummaryMetric({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden px-4 py-4 first:pl-0 sm:first:pr-4 sm:last:pl-4">
      <span
        aria-hidden="true"
        className="absolute left-0 top-4 h-[calc(100%-2rem)] w-1 rounded-full"
        style={{ backgroundColor: accent }}
      />
      <dt className="pl-3 text-[11px] leading-5 text-[var(--text-muted)]">{label}</dt>
      <dd className="mt-2 break-words pl-3 text-[20px] font-medium leading-7 text-[var(--text-primary)]">
        {value}
      </dd>
      <dd className="mt-2 pl-3 text-[10px] leading-4 text-[var(--text-muted)]">
        {detail}
      </dd>
    </div>
  );
}

function OverviewInsight({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="min-w-0 border-t border-[var(--border-subtle)] pt-4">
      <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
        {label}
      </dt>
      <dd className="mt-3 break-words text-[20px] font-medium leading-7 text-[var(--text-primary)]">
        {value}
      </dd>
      <dd className="mt-2 text-[11px] leading-5 text-[var(--text-muted)]">
        {detail}
      </dd>
    </div>
  );
}

function createPieBackground(metrics: OverviewMetric[]) {
  const total = metrics.reduce((sum, metric) => sum + metric.amount, 0);

  if (total <= 0) {
    return "conic-gradient(var(--border-subtle) 0deg 360deg)";
  }

  let cursor = 0;
  const segments = metrics
    .filter((metric) => metric.amount > 0)
    .map((metric) => {
      const start = cursor;
      const size = (metric.amount / total) * 360;
      cursor += size;

      return `${metric.accent} ${start}deg ${cursor}deg`;
    });

  return `conic-gradient(${segments.join(", ")})`;
}

function getTopExpenseCategory(expenses: Expense[]) {
  const categoryTotals = expenses.reduce<Record<string, number>>(
    (totals, expense) => {
      const category = expense.category || "Uncategorized";
      totals[category] = (totals[category] ?? 0) + expense.amount;

      return totals;
    },
    {},
  );

  return (
    Object.entries(categoryTotals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((first, second) => second.amount - first.amount)[0] ?? null
  );
}

function createBalanceMessage(netSavings: number) {
  if (netSavings > 0) {
    return `${formatCurrency(netSavings)} available after expenses`;
  }

  if (netSavings < 0) {
    return `${formatCurrency(Math.abs(netSavings))} above income this period`;
  }

  return "Income and expenses are even for the selected period";
}
