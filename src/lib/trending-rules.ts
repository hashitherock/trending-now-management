import type { Product } from "./trending-catalog";

export const MAX_TRENDING = 18;
export const RECOMMENDED_MIN = 12;
export function addTrending(ids: string[], id: string): string[] {
  if (ids.includes(id) || ids.length >= MAX_TRENDING) return ids;
  return [...ids, id];
}
export function replaceTrending(ids: string[], oldId: string, newId: string): string[] {
  if (!ids.includes(oldId) || ids.includes(newId)) return ids;
  return ids.map((id) => (id === oldId ? newId : id));
}
export function belowRecommended(ids: string[]): boolean {
  return ids.length < RECOMMENDED_MIN;
}
export function selectedProducts(ids: string[], products: Product[]): Product[] {
  return ids.flatMap((id) => {
    const product = products.find((p) => p.id === id);
    return product ? [product] : [];
  });
}

export const categoryFields = ["category", "subcategory", "level3", "level4"] as const;
export type CatalogFilters = {
  name: string;
  identifier: string;
  levels: string[];
  brand: string;
  status: string;
  minPrice: string;
  maxPrice: string;
  stock: string;
};
export function emptyCatalogFilters(): CatalogFilters {
  return {
    name: "",
    identifier: "",
    levels: ["all", "all", "all", "all"],
    brand: "all",
    status: "all",
    minPrice: "",
    maxPrice: "",
    stock: "all",
  };
}
export function categoryOptions(products: Product[], levels: string[], index: number): string[] {
  const field = categoryFields[index];
  if (!field || categoryFields.slice(0, index).some((_, i) => !levels[i] || levels[i] === "all"))
    return [];
  return [
    ...new Set(
      products
        .filter((p) => categoryFields.slice(0, index).every((parent, i) => levels[i] === p[parent]))
        .map((p) => p[field])
        .filter(Boolean),
    ),
  ];
}
export function changeCategoryLevel(levels: string[], index: number, value: string): string[] {
  return levels.map((level, i) => (i === index ? value : i > index ? "all" : level));
}
export function filterCatalog(products: Product[], filters: CatalogFilters): Product[] {
  const name = filters.name.trim().toLowerCase();
  const identifier = filters.identifier.trim().toLowerCase();
  return products.filter((p) => {
    const price = p.salePrice ?? p.price;
    return (
      p.name.toLowerCase().includes(name) &&
      `${p.id} ${p.sku}`.toLowerCase().includes(identifier) &&
      categoryFields.every(
        (field, i) =>
          !filters.levels[i] || filters.levels[i] === "all" || filters.levels[i] === p[field],
      ) &&
      (filters.brand === "all" || p.brand === filters.brand) &&
      (filters.status === "all" || p.status === filters.status) &&
      (filters.minPrice === "" || price >= Number(filters.minPrice)) &&
      (filters.maxPrice === "" || price <= Number(filters.maxPrice)) &&
      (filters.stock === "all" || (filters.stock === "in" ? p.stock > 0 : p.stock === 0))
    );
  });
}
