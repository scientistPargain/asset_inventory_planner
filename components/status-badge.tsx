import { Badge } from "@/components/ui/badge";
import { cn } from "@/helpers/utils";
import type { Condition, PlanAction } from "@/models/types";

const conditionStyles: Record<Condition, string> = {
  Good: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Fair: "bg-blue-50 text-blue-700 border-blue-200",
  Poor: "bg-amber-50 text-amber-700 border-amber-200",
  Critical: "bg-red-50 text-red-700 border-red-200",
};

const actionStyles: Record<PlanAction, string> = {
  Replace: "bg-red-50 text-red-700 border-red-200",
  Maintain: "bg-amber-50 text-amber-700 border-amber-200",
  Monitor: "bg-emerald-50 text-emerald-700 border-emerald-200",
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

