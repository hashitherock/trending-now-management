import { describe, expect, it } from "vitest";
import { initialDailyState, parseDailyState, publishUpdate, recordReplacement, summarizeUpdate } from "@/lib/daily-updates";

describe("Manual daily updates", () => {
  it("summarizes additions, removals, explicit replacements and exact display order", () => {
    expect(summarizeUpdate(["a", "b", "c"], ["d", "b", "e"], [{ from: "a", to: "d" }])).toEqual({ added: ["d", "e"], removed: ["a", "c"], replaced: [{ from: "a", to: "d" }], order: ["d", "b", "e"] });
  });
  it("keeps saving separate from published products", () => {
    const state = { ...initialDailyState(["a"]), savedIds: ["b"] };
    expect(parseDailyState(JSON.stringify(state), ["a", "b"], ["a"]).publishedIds).toEqual(["a"]);
    expect(parseDailyState(JSON.stringify(state), ["a", "b"], ["a"]).savedIds).toEqual(["b"]);
  });
  it("allows multiple manual publications at the same instant without a daily restriction", () => {
    const time = "2026-12-10T06:37:00.000Z";
    const first = publishUpdate(initialDailyState(["a"]), ["b"], [], time);
    const second = publishUpdate(first, ["c", "b"], [], time);
    expect(second.publishedIds).toEqual(["c", "b"]);
    expect(second.history).toHaveLength(2);
    expect(second.history[0]).toMatchObject({ timestamp: time, previousCount: 1, newCount: 2, added: ["c"], removed: [], updatedBy: "Store Admin" });
  });
  it("publishes all 18 products without modifying the catalog or previous state", () => {
    const ids = Array.from({ length: 18 }, (_, i) => String(i));
    const previous = initialDailyState(["old"]);
    expect(publishUpdate(previous, ids, [], "2026-12-10T06:37:00Z").publishedIds).toEqual(ids);
    expect(previous.publishedIds).toEqual(["old"]);
    expect(() => publishUpdate(previous, [...ids, "19"], [], "2026-12-10T06:37:00Z")).toThrow();
  });
  it("tracks replacement chains without mislabeling an unrelated add/remove", () => {
    const pairs = recordReplacement(recordReplacement([], "a", "b"), "b", "c");
    expect(summarizeUpdate(["a"], ["c"], pairs).replaced).toEqual([{ from: "a", to: "c" }]);
    expect(summarizeUpdate(["a"], ["d"], pairs).replaced).toEqual([]);
  });
  it("restores saved selections, published order and history after a demo reload", () => {
    const published = publishUpdate(initialDailyState(["a"]), ["b", "a"], [], "2026-12-10T06:37:00Z");
    expect(parseDailyState(JSON.stringify(published), ["a", "b"], ["a"])).toEqual(published);
  });
  it("recovers safely from invalid or corrupt browser data", () => {
    for (const raw of ["invalid", "{}", JSON.stringify({ ...initialDailyState(["a"]), savedIds: ["unknown"] }), JSON.stringify({ ...initialDailyState(["a"]), history: [{}] })]) {
      expect(parseDailyState(raw, ["a"], ["a"])).toEqual(initialDailyState(["a"]));
    }
  });
});