import { cn } from "@/lib/utils";

export function Logo({
  className,
  withWordmark = true,
}: {
  className?: string;
  withWordmark?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-violet-500 shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          aria-hidden
        >
          <path
            d="M12 3l2.4 4.86L20 8.6l-4 3.9.94 5.5L12 15.9 7.06 18l.94-5.5-4-3.9 5.6-.74L12 3z"
            fill="currentColor"
          />
        </svg>
      </div>
      {withWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            Loyalty Agent
          </span>
          <span className="text-[11px] text-sidebar-muted">AI loyalty cloud</span>
        </div>
      )}
    </div>
  );
}
