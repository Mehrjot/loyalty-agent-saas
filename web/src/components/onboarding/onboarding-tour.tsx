"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Users,
  Gift,
  BarChart3,
  ArrowRight,
  X,
  Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TourStep {
  title: string;
  description: string;
  icon: typeof Sparkles;
  href?: string;
}

const STEPS: TourStep[] = [
  {
    title: "Welcome to Loyalty Agent",
    description:
      "Your AI-native loyalty platform. Turn a plain-language goal into customer segments, campaigns, and personalized offers — in seconds.",
    icon: Rocket,
  },
  {
    title: "Start with your customers",
    description:
      "Customers are grouped into smart segments (high-value, at-risk, dormant, and more). Visit Segments to explore them, or build your own audience with custom rules.",
    icon: Users,
    href: "/segments",
  },
  {
    title: "Generate AI campaigns",
    description:
      "Describe what you want to achieve — like 'win back lapsed customers' — and the AI writes the campaign copy, picks target segments, and recommends channels.",
    icon: Sparkles,
    href: "/campaigns",
  },
  {
    title: "Create personalized offers",
    description:
      "Each campaign generates per-segment offers with projected business impact — reach, estimated redemptions, and revenue, before you launch.",
    icon: Gift,
    href: "/offers",
  },
  {
    title: "Measure what matters",
    description:
      "Track the engagement funnel from sent to redeemed, monitor conversion rates, and analyze segment performance — all in the Analytics dashboard.",
    icon: BarChart3,
    href: "/analytics",
  },
];

const TOUR_KEY = "loyalty_tour_completed";

export function OnboardingTour() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Show tour only on first visit
    const completed = localStorage.getItem(TOUR_KEY);
    if (!completed) {
      // Small delay so the page renders first
      const t = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  function finish() {
    localStorage.setItem(TOUR_KEY, "true");
    setOpen(false);
    setStep(0);
  }

  function next() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      finish();
    }
  }

  if (!open) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md animate-fade-in rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <button
          onClick={finish}
          className="absolute right-4 top-4 text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Skip tour"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-violet-500 text-white shadow-lg">
          <Icon className="h-7 w-7" />
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {current.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {current.description}
        </p>

        {/* Progress dots */}
        <div className="mt-6 flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === step ? "w-6 bg-primary" : "w-1.5 bg-border"
              )}
              aria-label={`Go to step ${i + 1}`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={finish}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {current.href && !isLast && (
              <Button
                variant="outline"
                onClick={() => {
                  router.push(current.href!);
                }}
              >
                Take me there
              </Button>
            )}
            <Button onClick={next}>
              {isLast ? "Get started" : "Next"}
              {!isLast && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Button to manually re-launch the tour (e.g. from Settings). */
export function RestartTourButton() {
  function restart() {
    localStorage.removeItem(TOUR_KEY);
    window.location.reload();
  }
  return (
    <Button variant="outline" size="sm" onClick={restart}>
      <Rocket className="h-4 w-4" />
      Restart tour
    </Button>
  );
}
