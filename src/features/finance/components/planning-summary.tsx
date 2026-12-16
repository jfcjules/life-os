type PlanningMetric = { label: string; value: string; detail: string };

export function PlanningSummary({ label, value, description, metrics }: {
  label: string;
  value: string;
  description: string;
  metrics: PlanningMetric[];
}) {
  return (
    <section aria-label={label} className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-focal)] px-5 py-6 sm:px-7 sm:py-8">
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full border border-[color:color-mix(in_srgb,var(--color-action-primary)_25%,transparent)]" />
      <div className="relative grid gap-7 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:items-center">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">{label}</p>
          <p className="mt-3 break-words font-[family-name:var(--font-display)] text-[44px] leading-none tracking-[-0.04em] text-[var(--text-primary)] sm:text-[56px]">{value}</p>
          <p className="mt-4 text-[13px] leading-6 text-[var(--text-muted)]">{description}</p>
        </div>
        <dl className="grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2 sm:divide-x sm:divide-[var(--border-subtle)] sm:border-t-0 sm:pt-0">
          {metrics.map((metric) => <div key={metric.label} className="min-w-0 sm:px-5 sm:first:pl-0">
            <dt className="text-[11px] leading-5 text-[var(--text-muted)]">{metric.label}</dt>
            <dd className="mt-3 break-words text-[23px] font-medium leading-7 text-[var(--text-primary)]">{metric.value}</dd>
            <dd className="mt-1 text-[11px] leading-5 text-[var(--text-muted)]">{metric.detail}</dd>
          </div>)}
        </dl>
      </div>
    </section>
  );
}
