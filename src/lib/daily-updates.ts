import { MAX_TRENDING } from "./trending-rules";

export const DAILY_STORAGE_KEY = "sholok.trending.daily.v1";
export type Replacement = { from: string; to: string };
export type UpdateSummary = {
  added: string[];
  removed: string[];
  replaced: Replacement[];
  order: string[];
};
export type Activity = UpdateSummary & {
  timestamp: string;
  previousCount: number;
  newCount: number;
  updatedBy: string;
};
export type DailyState = {
  savedIds: string[];
  publishedIds: string[];
  replacements: Replacement[];
  history: Activity[];
  savedAt: string | null;
};
export function initialDailyState(ids: string[]): DailyState {
  return { savedIds: [...ids], publishedIds: [...ids], replacements: [], history: [], savedAt: null };
}
export function recordReplacement(pairs: Replacement[], from: string, to: string): Replacement[] {
  const original = pairs.find((pair) => pair.to === from)?.from ?? from;
  return [...pairs.filter((pair) => pair.to !== from && pair.from !== from), { from: original, to }];
}
export function summarizeUpdate(previous: string[], current: string[], pairs: Replacement[]): UpdateSummary {
  const added = current.filter((id) => !previous.includes(id));
  const removed = previous.filter((id) => !current.includes(id));
  const replaced = pairs.filter((pair) => removed.includes(pair.from) && added.includes(pair.to));
  return { added, removed, replaced, order: [...current] };
}
export function publishUpdate(state: DailyState, ids: string[], pairs: Replacement[], timestamp: string): DailyState {
  if (ids.length > MAX_TRENDING || new Set(ids).size !== ids.length) throw new Error("Invalid selection");
  const summary = summarizeUpdate(state.publishedIds, ids, pairs);
  return {
    savedIds: [...ids], publishedIds: [...ids], replacements: [], savedAt: timestamp,
    history: [{ ...summary, timestamp, previousCount: state.publishedIds.length, newCount: ids.length, updatedBy: "Store Admin" }, ...state.history],
  };
}
export function parseDailyState(raw: string | null, validIds: string[], fallback: string[]): DailyState {
  const empty = initialDailyState(fallback);
  if (!raw) return empty;
  try {
    const value: unknown = JSON.parse(raw);
    const isIds = (ids: unknown): ids is string[] => Array.isArray(ids) && ids.length <= MAX_TRENDING && ids.every((id: unknown) => typeof id === "string" && validIds.includes(id)) && new Set(ids).size === ids.length;
    const isPairs = (pairs: unknown): pairs is Replacement[] => Array.isArray(pairs) && pairs.every((pair: unknown) => typeof pair === "object" && pair !== null && "from" in pair && "to" in pair && typeof pair.from === "string" && typeof pair.to === "string" && validIds.includes(pair.from) && validIds.includes(pair.to));
    const isDate = (date: unknown): date is string => typeof date === "string" && Number.isFinite(Date.parse(date));
    if (typeof value !== "object" || value === null || !("savedIds" in value) || !("publishedIds" in value) || !("history" in value) || !("replacements" in value) || !("savedAt" in value)) return empty;
    if (!isIds(value.savedIds) || !isIds(value.publishedIds) || !isPairs(value.replacements) || !(value.savedAt === null || isDate(value.savedAt)) || !Array.isArray(value.history)) return empty;
    const history: Activity[] = [];
    for (const entry of value.history) {
      if (typeof entry !== "object" || entry === null || !isDate(entry.timestamp) || !isIds(entry.added) || !isIds(entry.removed) || !isIds(entry.order) || !isPairs(entry.replaced) || !Number.isInteger(entry.previousCount) || entry.previousCount < 0 || entry.previousCount > MAX_TRENDING || entry.newCount !== entry.order.length || typeof entry.updatedBy !== "string") return empty;
      history.push({ timestamp: entry.timestamp, added: entry.added, removed: entry.removed, replaced: entry.replaced, order: entry.order, previousCount: entry.previousCount, newCount: entry.newCount, updatedBy: entry.updatedBy });
    }
    return { savedIds: value.savedIds, publishedIds: value.publishedIds, replacements: value.replacements, history, savedAt: value.savedAt };
  } catch { return empty; }
}