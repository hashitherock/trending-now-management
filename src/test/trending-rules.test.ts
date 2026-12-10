import { describe, expect, it } from "vitest";
import { catalog, categories } from "@/lib/trending-catalog";
import {
  addTrending,
  belowRecommended,
  replaceTrending,
  removeTrending,
  moveTrending,
  selectedProducts,
  categoryOptions,
  changeCategoryLevel,
  emptyCatalogFilters,
  filterCatalog,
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
  it("uses the exact 13 official main categories in the supplied order", () => {
    expect(categories).toEqual([
      "Women's Clothing",
      "Men's Clothing",
      "Beauty & Makeup",
      "Personal Care",
      "Fashion & Lifestyle",
      "Health & Wellness",
      "Baby Care",
      "Home & Kitchen",
      "Cleaning Supplies",
      "Stationery & Office",
      "Pet Care",
      "Toys & Sports",
      "Vehicle Essentials",
    ]);
    expect(categoryOptions(["all", "all", "all", "all"], 0)).toEqual(categories);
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
  it("changes display position and gives the storefront exactly that order", () => {
    const ids = ["78", "79", "80"];
    const result = moveTrending(ids, "80", 1);
    expect(result).toEqual(["80", "78", "79"]);
    expect(selectedProducts(result, catalog).map((product) => product.id)).toEqual([
      "80",
      "78",
      "79",
    ]);
    expect(moveTrending(result, "80", 3)).toEqual(["78", "79", "80"]);
    expect(ids).toEqual(["78", "79", "80"]);
  });
  it("rejects invalid positions without losing selected products", () => {
    for (const position of [0, 4, 1.5, NaN]) {
      expect(moveTrending(["78", "79", "80"], "79", position)).toEqual(["78", "79", "80"]);
    }
    expect(moveTrending(["78", "79"], "missing", 1)).toEqual(["78", "79"]);
  });
  it("removes only selected IDs and immediately frees a slot and excludes them from the storefront", () => {
    const ids = catalog.slice(0, 18).map((product) => product.id);
    const first = ids[0];
    if (!first) throw new Error("Empty selection");
    const result = removeTrending(ids, [first]);
    expect(result).toHaveLength(17);
    expect(18 - result.length).toBe(1);
    expect(selectedProducts(result, catalog).some((product) => product.id === first)).toBe(false);
    expect(catalog.some((product) => product.id === first)).toBe(true);
    expect(ids).toHaveLength(18);
  });
  it("bulk removes selected products and preserves the order of remaining products", () => {
    expect(removeTrending(["78", "79", "80", "83"], ["79", "83"])).toEqual(["78", "80"]);
  });
  it("clears every trending product without modifying the original catalog", () => {
    const snapshot = JSON.stringify(catalog);
    const ids = catalog.slice(0, 12).map((product) => product.id);
    const result = removeTrending(ids, ids);
    expect(result).toEqual([]);
    expect(selectedProducts(result, catalog)).toEqual([]);
    expect(catalog).toHaveLength(39);
    expect(JSON.stringify(catalog)).toBe(snapshot);
  });
  it("replacement preserves display position and does not modify catalog records", () => {
    const snapshot = JSON.stringify(catalog);
    expect(replaceTrending(["78", "79", "80"], "79", "177")).toEqual(["78", "177", "80"]);
    expect(JSON.stringify(catalog)).toBe(snapshot);
  });
  it("prevents duplicate checkbox or button additions", () => {
    expect(addTrending(["78"], "78")).toEqual(["78"]);
  });
  it("offers official branches even when they contain no sample products", () => {
    expect(categoryOptions(["Baby Care", "Diapers", "all", "all"], 2)).toEqual([
      "Medium (5-13kg) Diapers",
      "Large (10-16kg) Diapers",
      "Extra Large (15+kg) Diapers",
      "Small (3-7kg) Diapers",
      "Newborn (2-5kg) Diapers",
    ]);
    expect(categoryOptions(["Women's Clothing", "Pakistani Suits", "all", "all"], 2)).toEqual([
      "Adan's Libas",
      "Arham Textile",
      "Binaas",
      "Charizma",
      "Guljee",
      "Maalhar Textile",
      "Nur",
      "Supreme",
      "Zebaish",
    ]);
    expect(categoryOptions(["Women's Clothing", "Tops", "Pullovers", "all"], 3)).toEqual([
      "O-Neck Pullovers",
    ]);
    expect(categoryOptions(["Stationery & Office", "Arts & Crafts", "all", "all"], 2)).toEqual([
      "Color Pencils",
    ]);
    expect(categoryOptions(["Home & Kitchen", "Lights & Electrical", "all", "all"], 2)).toEqual([
      "Lights",
      "Mosquito Swatter",
      "Electric & Multiplug",
      "Electronics",
    ]);
  });
  it("does not invent descendants or mix parent branches", () => {
    for (const main of [
      "Beauty & Makeup",
      "Fashion & Lifestyle",
      "Toys & Sports",
      "Vehicle Essentials",
    ]) {
      expect(categoryOptions([main, "all", "all", "all"], 1)).toEqual([]);
    }
    expect(categoryOptions(["all", "all", "all", "all"], 1)).toEqual([]);
    expect(categoryOptions(["Men's Clothing", "Tops", "Pullovers", "all"], 3)).toEqual([]);
    expect(categoryOptions(["Women's Clothing", "Dresses", "all", "all"], 2)).toEqual([]);
  });
  it("resets dependent categories when a parent changes", () => {
    expect(
      changeCategoryLevel(
        ["Women's Clothing", "Tops", "Pullovers", "O-Neck Pullovers"],
        0,
        "Baby Care",
      ),
    ).toEqual(["Baby Care", "all", "all", "all"]);
    expect(
      changeCategoryLevel(
        ["Women's Clothing", "Tops", "Pullovers", "O-Neck Pullovers"],
        1,
        "Dresses",
      ),
    ).toEqual(["Women's Clothing", "Dresses", "all", "all"]);
  });
  it("keeps every classified sample on a valid official path and unmatched food unclassified", () => {
    expect(catalog.filter((p) => !p.category).map((p) => p.id)).toEqual(["16", "17"]);
    for (const product of catalog.filter((p) => p.category)) {
      const levels = [product.category, product.subcategory, product.level3, product.level4];
      levels.forEach((value, index) => {
        if (value) expect(categoryOptions(levels, index)).toContain(value);
        else expect(levels.slice(index).every((level) => level === "")).toBe(true);
      });
    }
  });
  it("searches product names separately from ID and SKU", () => {
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), name: "macbook" }).map((p) => p.id),
    ).toEqual(["78"]);
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), identifier: "SH-00078" }).map((p) => p.id),
    ).toEqual(["78"]);
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), identifier: "78" }).map((p) => p.id),
    ).toEqual(["78", "178"]);
  });
  it("combines brand and Active/Inactive status filters", () => {
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), brand: "Huawei", status: "Inactive" }).map(
        (p) => p.id,
      ),
    ).toEqual(["80"]);
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), brand: "Huawei", status: "Active" }),
    ).toEqual([]);
  });
  it("filters inclusive price boundaries using the current sale or regular price", () => {
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), minPrice: "999", maxPrice: "999" }).map(
        (p) => p.id,
      ),
    ).toEqual(["1"]);
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), minPrice: "1000", maxPrice: "999" }),
    ).toEqual([]);
  });
  it("filters in-stock and out-of-stock products", () => {
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), stock: "out" }).map((p) => p.id),
    ).toEqual(["80", "89", "95"]);
    expect(
      filterCatalog(catalog, { ...emptyCatalogFilters(), stock: "in", identifier: "SH-00080" }),
    ).toEqual([]);
  });
  it("filters at any category level and resets to the complete catalog", () => {
    expect(
      filterCatalog(catalog, {
        ...emptyCatalogFilters(),
        levels: ["Personal Care", "Women's Care", "Women's Perfume", "all"],
      }).map((p) => p.id),
    ).toEqual(["7", "8"]);
    expect(filterCatalog(catalog, emptyCatalogFilters())).toHaveLength(39);
  });
});
