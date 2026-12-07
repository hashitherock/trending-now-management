import { describe, expect, it } from "vitest";
import { catalog, categories } from "@/lib/trending-catalog";
import {
  addTrending,
  belowRecommended,
  replaceTrending,
  selectedProducts,
} from "@/lib/trending-rules";

describe("Manual Trending Now selection", () => {
  it("prevents adding a nineteenth product", () => {
    const ids = catalog.slice(0, 18).map((p) => p.id);
    const next = catalog[18];
    if (!next) throw new Error("Sample catalog needs at least 19 products");
    expect(addTrending(ids, next.id)).toEqual(ids);
    expect(addTrending(ids.slice(0, 17), next.id)).toHaveLength(18);
  });
  it("warns below the recommended minimum of 12", () => {
    expect(belowRecommended(Array.from({ length: 11 }, (_, i) => String(i)))).toBe(true);
    expect(belowRecommended(Array.from({ length: 12 }, (_, i) => String(i)))).toBe(false);
  });
  it("allows manual selection from all 13 main categories and category levels", () => {
    expect(categories).toHaveLength(13);
    for (const category of categories) {
      const product = catalog.find((p) => p.category === category);
      if (!product) throw new Error(`Missing category: ${category}`);
      expect(addTrending([], product.id)).toEqual([product.id]);
      expect(
        product.subcategory.length > 0 && product.level3.length > 0 && product.level4.length > 0,
      ).toBe(true);
    }
  });
  it("shows only manually selected products in the storefront", () => {
    const product = catalog[0];
    if (!product) throw new Error("Empty catalog");
    expect(selectedProducts([product.id], catalog).map((p) => p.id)).toEqual([product.id]);
    expect(selectedProducts([], catalog)).toEqual([]);
  });
  it("replaces a product without increasing the selection or creating duplicates", () => {
    expect(replaceTrending(["a", "b"], "a", "c")).toEqual(["c", "b"]);
    expect(replaceTrending(["a", "b"], "a", "b")).toEqual(["a", "b"]);
  });
});
