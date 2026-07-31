import { Check, MapPin, Flag } from "lucide-react";
import { cn } from "@/lib/utils";

interface RouteStepperProps {
  steps: string[];
  currentStep: number;
}

export function RouteStepper({ steps, currentStep }: RouteStepperProps) {
  return (
    <ol className="flex items-start gap-0" aria-label="Quote progress">
      {steps.map((label, index) => {
        const isComplete = index < currentStep;
        const isCurrent = index === currentStep;
        const isFirst = index === 0;
        const isLast = index === steps.length - 1;

        return (
          <li key={label} className="flex flex-1 flex-col items-center gap-2 last:flex-none">
            <div className="flex w-full items-center">
              <div
                className={cn(
                  "h-0.5 flex-1",
                  isFirst && "invisible",
                  isComplete ? "bg-route" : "bg-ink/10"
                )}
              />
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors",
                  isCurrent && "border-amber bg-amber text-ink",
                  isComplete && !isCurrent && "border-route bg-route text-white",
                  !isCurrent && !isComplete && "border-ink/15 bg-white text-ink/40"
                )}
              >
                {isFirst ? (
                  <MapPin className="h-3.5 w-3.5" />
                ) : isLast ? (
                  <Flag className="h-3.5 w-3.5" />
                ) : isComplete ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  index + 1
                )}
              </div>
              <div
                className={cn(
                  "h-0.5 flex-1",
                  isLast && "invisible",
                  isComplete ? "bg-route" : "bg-ink/10"
                )}
              />
            </div>
            <span
              className={cn(
                "hidden text-center text-[11px] font-medium leading-tight sm:block",
                isCurrent ? "text-ink" : "text-slate"
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
