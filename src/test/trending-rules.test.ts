import { describe, expect, it } from "vitest";
import { catalog, categories } from "@/lib/trending-catalog";
import {
  addTrending,
  belowRecommended,
  replaceTrending,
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
  it("prevents duplicate checkbox or button additions", () => {
    expect(addTrending(["78"], "78")).toEqual(["78"]);
  });
  it("limits category options to the selected parents and disables unavailable levels", () => {
    expect(categoryOptions(catalog, ["all", "all", "all", "all"], 0)).toHaveLength(13);
    expect(categoryOptions(catalog, ["all", "all", "all", "all"], 1)).toEqual([]);
    expect(categoryOptions(catalog, ["Electronics", "all", "all", "all"], 1)).toEqual([
      "Computers",
    ]);
    expect(categoryOptions(catalog, ["Electronics", "Computers", "all", "all"], 2)).toEqual([
      "Laptops",
    ]);
    expect(categoryOptions(catalog, ["Electronics", "Computers", "Laptops", "all"], 3)).toEqual([
      "Ultrabooks",
    ]);
    expect(categoryOptions(catalog, ["Electronics", "Clothing", "Shirts", "all"], 3)).toEqual([]);
  });
  it("resets dependent categories when a parent changes", () => {
    expect(
      changeCategoryLevel(["Electronics", "Computers", "Laptops", "Ultrabooks"], 0, "Footwear"),
    ).toEqual(["Footwear", "all", "all", "all"]);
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
        levels: ["Electronics", "Computers", "Laptops", "Ultrabooks"],
      }).map((p) => p.id),
    ).toEqual(["78", "79", "80"]);
    expect(filterCatalog(catalog, emptyCatalogFilters())).toHaveLength(39);
  });
});
