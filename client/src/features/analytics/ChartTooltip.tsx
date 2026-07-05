interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
  unit?: string;
}

/** Themed tooltip for Recharts — text uses ink tokens, mark carries color. */
export function ChartTooltip({ active, label, payload, unit }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-md">
      {label && <p className="mb-1 font-medium text-foreground">{label}</p>}
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-muted-foreground">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color ?? 'var(--primary)' }}
          />
          <span>{entry.name}</span>
          <span className="ml-auto font-medium text-foreground">
            {entry.value}
            {unit ?? ''}
          </span>
        </div>
      ))}
    </div>
  );
}
