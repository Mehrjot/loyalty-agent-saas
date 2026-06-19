"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Circle, Moon, Sun } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
} from "@/components/ui/dialog";
import { SidebarNav } from "./sidebar";
import { NAV_ITEMS } from "./nav-items";
import { api } from "@/lib/api";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

function currentTitle(pathname: string): string {
  const match = NAV_ITEMS.find(
    (i) => pathname === i.href || pathname.startsWith(i.href + "/")
  );
  return match?.description ?? "Loyalty Agent";
}

export function Topbar() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [status, setStatus] = useState<"online" | "offline" | "checking">(
    "checking"
  );
  const [llmMode, setLlmMode] = useState<"mock" | "live" | null>(null);

  useEffect(() => {
    let active = true;
    api
      .health()
      .then((h) => {
        if (!active) return;
        setStatus("online");
        setLlmMode(h.llmMode);
      })
      .catch(() => active && setStatus("offline"));
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
          <DialogTrigger asChild>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
          </DialogTrigger>
          <DialogContent className="left-0 top-0 h-full max-w-64 translate-x-0 translate-y-0 rounded-none border-0 p-0">
            <DialogTitle className="sr-only">Navigation</DialogTitle>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </DialogContent>
        </Dialog>
        <h2 className="text-sm font-medium text-muted-foreground">
          {currentTitle(pathname)}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={cn(
            "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium sm:flex",
            status === "online"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/30 dark:bg-emerald-950/20 dark:text-emerald-400"
              : status === "offline"
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/30 dark:bg-rose-950/20 dark:text-rose-400"
              : "border-border bg-secondary text-muted-foreground"
          )}
        >
          <Circle
            className={cn(
              "h-2 w-2 fill-current",
              status === "online" && "text-emerald-500",
              status === "offline" && "text-rose-500"
            )}
          />
          {status === "online"
            ? "API online"
            : status === "offline"
            ? "API offline"
            : "Checking…"}
        </div>
        {llmMode && (
          <span
            className={cn(
              "hidden rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset sm:inline",
              llmMode === "live"
                ? "bg-primary/10 text-primary ring-primary/20"
                : "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/20 dark:text-amber-400 dark:ring-amber-900/40"
            )}
          >
            {llmMode === "live" ? "Live AI" : "Mock AI"}
          </span>
        )}
        <button
          onClick={toggle}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-secondary"
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-violet-500 text-sm font-semibold text-white">
          LA
        </div>
      </div>
    </header>
  );
}
