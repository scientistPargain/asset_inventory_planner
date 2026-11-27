import { Badge } from "@/components/ui/badge";
import { cn } from "@/helpers/utils";
import type { Condition, PlanAction } from "@/models/types";

const conditionStyles: Record<Condition, string> = {
  Good: "bg-good/15 text-good border-good/30",
  Fair: "bg-warn/15 text-amber-800 border-warn/40",
  Poor: "bg-orange-500/15 text-orange-800 border-orange-500/30",
  Critical: "bg-critical/15 text-critical border-critical/30",
};

const actionStyles: Record<PlanAction, string> = {
  Replace: "bg-critical/15 text-critical border-critical/30",
  Maintain: "bg-warn/15 text-amber-800 border-warn/40",
  Monitor: "bg-good/15 text-good border-good/30",
};

export function ConditionBadge({ condition }: { condition: Condition }) {
  return (
    <Badge variant="outline" className={cn("font-medium", conditionStyles[condition])}>
      {condition}
    </Badge>
  );
}

export function ActionBadge({ action }: { action: PlanAction }) {
  return (
    <Badge variant="outline" className={cn("font-medium", actionStyles[action])}>
      {action}
    </Badge>
  );
}

