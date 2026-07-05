import { cn } from '@/lib/utils';

/** IntellMeet wordmark + logo glyph. */
export function Brand({ className, collapsed }: { className?: string; collapsed?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M5 7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v5A2.5 2.5 0 0 1 16.5 15H11l-4 3v-3A2.5 2.5 0 0 1 5 12.5z"
            fill="currentColor"
          />
        </svg>
      </span>
      {!collapsed && (
        <span className="text-base font-semibold tracking-tight">
          Intell<span className="text-primary">Meet</span>
        </span>
      )}
    </div>
  );
}
