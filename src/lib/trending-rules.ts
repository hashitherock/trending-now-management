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
