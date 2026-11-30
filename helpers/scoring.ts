import { REFERENCE_DATE } from "@/helpers/data";
import { clamp, formatDate, monthsBetween, yearsBetween } from "@/helpers/format";
import type { Asset, PlanAction, PlanItem, ScoringWeights } from "@/models/types";

export const DEFAULT_WEIGHTS: ScoringWeights = {
  condition: 0.3,
  age: 0.25,
  maintenance: 0.15,
  criticality: 0.15,
  leadTime: 0.15,
};

function conditionUrgency(score: number): number {
  return clamp(100 - score, 0, 100);
}

function ageUrgency(ageYears: number, expectedLifeYears: number): number {
  return clamp((ageYears / expectedLifeYears) * 100, 0, 130);
}

function maintenanceUrgency(monthsSinceMaintenance: number): number {
  // 0 months -> 0 urgency, 24+ months -> 100 urgency
  return clamp((monthsSinceMaintenance / 24) * 100, 0, 100);
}

function criticalityUrgency(criticality: Asset["criticality"]): number {
  return (criticality / 5) * 100;
}

function leadTimeUrgency(leadTimeMonths: number): number {
  // 0-12 months mapped to 0-100
  return clamp((leadTimeMonths / 12) * 100, 0, 100);
}

function latestMaintenanceDate(asset: Asset): string {
  const dates = [asset.lastInspectionDate, ...asset.maintenanceHistory.map((m) => m.date)];
  dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  return dates[0] ?? asset.installDate;
}

function determineAction(asset: Asset, lifeConsumedPercent: number, remainingLifeMonths: number): PlanAction {
  if (asset.condition === "Critical") return "Replace";
  if (remainingLifeMonths <= asset.leadTimeMonths + 6) return "Replace";
  if (lifeConsumedPercent >= 95 || asset.conditionScore < 35) return "Replace";
  if (asset.condition === "Poor" || asset.conditionScore < 55 || lifeConsumedPercent >= 80) return "Maintain";
  if (asset.condition === "Fair") return "Maintain";
  return "Monitor";
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + Math.round(months));
  return d;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function buildPlanItem(asset: Asset, weights: ScoringWeights = DEFAULT_WEIGHTS): PlanItem {
  const ageYears = yearsBetween(asset.installDate, REFERENCE_DATE);
  const lifeConsumedPercent = clamp((ageYears / asset.expectedLifeYears) * 100, 0, 160);
  const remainingLifeYears = Math.max(0, asset.expectedLifeYears - ageYears);
  const remainingLifeMonths = remainingLifeYears * 12;
  const lastMaint = latestMaintenanceDate(asset);
  const monthsSinceMaintenance = monthsBetween(lastMaint, REFERENCE_DATE);

  const conditionU = conditionUrgency(asset.conditionScore);
  const ageU = ageUrgency(ageYears, asset.expectedLifeYears);
  const maintU = maintenanceUrgency(monthsSinceMaintenance);
  const critU = criticalityUrgency(asset.criticality);
  const leadU = leadTimeUrgency(asset.leadTimeMonths);

  // Extra urgency when remaining life is inside procurement lead time window.
  const leadTimePressure = remainingLifeMonths <= asset.leadTimeMonths ? 15 : remainingLifeMonths <= asset.leadTimeMonths + 6 ? 8 : 0;

  const rawScore =
    conditionU * weights.condition +
    ageU * weights.age +
    maintU * weights.maintenance +
    critU * weights.criticality +
    leadU * weights.leadTime +
    leadTimePressure;

  const priorityScore = Math.round(clamp(rawScore, 0, 100));
  const action = determineAction(asset, lifeConsumedPercent, remainingLifeMonths);

  const reasons: string[] = [];
  const contributions = [
    { key: "Condition", points: conditionU * weights.condition, text: `Condition ${asset.condition} (${asset.conditionScore}/100), contributing ${Math.round(conditionU * weights.condition)} priority points.` },
    { key: "Age", points: ageU * weights.age, text: `Age ${ageYears.toFixed(1)} yr of ${asset.expectedLifeYears} yr expected life (${Math.round(lifeConsumedPercent)}% consumed).` },
    { key: "Maintenance recency", points: maintU * weights.maintenance, text: `Last maintenance/inspection ${Math.round(monthsSinceMaintenance)} month${Math.round(monthsSinceMaintenance) === 1 ? "" : "s"} ago (${formatDate(lastMaint)}).` },
    { key: "Criticality", points: critU * weights.criticality, text: `Criticality ${asset.criticality}/5 for ${asset.substation}; higher criticality increases service impact.` },
    { key: "Lead time", points: leadU * weights.leadTime, text: `Procurement lead time ${asset.leadTimeMonths} months; replacement cost ${asset.replacementCostUsd.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}.` },
  ].sort((a, b) => b.points - a.points);
  reasons.push(`Primary driver: ${contributions[0].key} (${Math.round(contributions[0].points)} pts).`);
  reasons.push(...contributions.map((c) => c.text));

  if (leadTimePressure > 0) {
    reasons.push(
      `Lead-time risk: estimated remaining life is ~${Math.max(0, Math.round(remainingLifeMonths))} months, which is within or close to the ${asset.leadTimeMonths}-month procurement window.`,
    );
  }

  const correctiveCount = asset.maintenanceHistory.filter((m) => m.type === "Corrective").length;
  if (correctiveCount > 0) {
    reasons.push(`${correctiveCount} corrective maintenance record${correctiveCount > 1 ? "s" : ""} indicate recurring issues.`);
  }

  let suggestedByDate: string;
  let orderByDate: string | null = null;

  if (action === "Replace") {
    const lifeBasedMonths = Math.max(0, remainingLifeMonths - asset.leadTimeMonths - 1);
    const conditionCap = asset.condition === "Critical" ? 0 : asset.condition === "Poor" ? 6 : 18;
    const criticalityCap = asset.criticality >= 5 ? 6 : asset.criticality >= 4 ? 12 : 24;
    const correctiveCap = correctiveCount >= 2 ? 3 : correctiveCount === 1 ? 6 : 24;
    const monthsUntilOrder = Math.max(0, Math.min(lifeBasedMonths, conditionCap, criticalityCap, correctiveCap));
    const orderBy = addMonths(REFERENCE_DATE, monthsUntilOrder);
    orderByDate = toIsoDate(orderBy);
    suggestedByDate = orderByDate;
    reasons.push(`Suggested action: Replace. Order by ${formatDate(orderByDate)} to allow for ${asset.leadTimeMonths}-month lead time${monthsUntilOrder < lifeBasedMonths ? "; date accelerated by condition/criticality/repair history" : " before estimated end-of-life"}.`);
  } else if (action === "Maintain") {
    const months = asset.condition === "Poor" || monthsSinceMaintenance > 12 ? 1 : 3;
    suggestedByDate = toIsoDate(addMonths(REFERENCE_DATE, months));
    reasons.push(`Suggested action: Maintain within ${months} month${months > 1 ? "s" : ""} to extend useful life and reduce failure risk.`);
  } else {
    const months = monthsSinceMaintenance > 9 ? 3 : 6;
    suggestedByDate = toIsoDate(addMonths(REFERENCE_DATE, months));
    reasons.push(`Suggested action: Monitor and inspect on the normal cycle (next review by ${formatDate(suggestedByDate)}).`);
  }

  return {
    asset,
    ageYears,
    lifeConsumedPercent,
    monthsSinceMaintenance,
    priorityScore,
    action,
    suggestedByDate,
    orderByDate,
    reasons,
  };
}

export function buildPlan(items: Asset[], weights: ScoringWeights = DEFAULT_WEIGHTS): PlanItem[] {
  return items
    .map((asset) => buildPlanItem(asset, weights))
    .sort((a, b) => b.priorityScore - a.priorityScore || b.asset.criticality - a.asset.criticality);
}
