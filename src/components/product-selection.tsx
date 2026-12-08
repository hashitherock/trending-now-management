import { useState } from "react";
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  Package,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { catalog, type Product } from "@/lib/trending-catalog";
import {
  categoryFields,
  categoryOptions,
  changeCategoryLevel,
  emptyCatalogFilters,
  filterCatalog,
  MAX_TRENDING,
  type CatalogFilters,
} from "@/lib/trending-rules";

const money = (price: number) => `৳ ${price.toLocaleString("en-BD")}`;
const categoryLabels = ["Main Category", "Subcategory", "3rd Level Category", "4th Level Category"];
const brands = [...new Set(catalog.map((p) => p.brand))].sort();

function FilterSelect({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="catalog-filter-field">
      <span>{label}</span>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All {label.toLowerCase()}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function ProductSelection({
  ids,
  replaceId,
  onSelect,
  onDeselect,
  onDone,
}: {
  ids: string[];
  replaceId: string | null;
  onSelect: (product: Product) => void;
  onDeselect: (id: string) => void;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState<CatalogFilters>(emptyCatalogFilters);
  const [applied, setApplied] = useState<CatalogFilters>(emptyCatalogFilters);
  const [page, setPage] = useState(1);
  const [advanced, setAdvanced] = useState(true);
  const [error, setError] = useState("");
  const results = filterCatalog(catalog, applied);
  const pages = Math.max(1, Math.ceil(results.length / 6));
  const visible = results.slice((page - 1) * 6, page * 6);
  const full = ids.length >= MAX_TRENDING;
  const changed = JSON.stringify(draft) !== JSON.stringify(applied);
  function update<K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setError("");
  }
  function reset() {
    setDraft(emptyCatalogFilters());
    setApplied(emptyCatalogFilters());
    setPage(1);
    setError("");
  }
  return (
    <DialogContent className="catalog-dialog advanced-catalog-dialog">
      <DialogHeader className="modal-header">
        <DialogTitle>{replaceId ? "Replace trending product" : "Product Selection"}</DialogTitle>
        <DialogDescription>
          {replaceId
            ? `Replacing ${catalog.find((p) => p.id === replaceId)?.name}`
            : "Trending Now Management"}{" "}
          · Sample catalog
        </DialogDescription>
      </DialogHeader>
      <div className="catalog-scroll-body">
        <form
          className="catalog-controls"
          onSubmit={(event) => {
            event.preventDefault();
            if (
              draft.minPrice !== "" &&
              draft.maxPrice !== "" &&
              Number(draft.minPrice) > Number(draft.maxPrice)
            ) {
              setError("Minimum price cannot exceed maximum price.");
              return;
            }
            setApplied({ ...draft, levels: [...draft.levels] });
            setPage(1);
            setError("");
          }}
        >
          <div className="catalog-filter-heading">
            <h3>
              <ListFilter /> Product Filters
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={advanced}
              onClick={() => setAdvanced(!advanced)}
            >
              {advanced ? "Fewer filters" : "More filters"}
            </Button>
          </div>
          <div className="catalog-search-fields">
            <label className="catalog-filter-field">
              Product Name
              <Input
                placeholder="Search product name…"
                value={draft.name}
                onChange={(e) => update("name", e.target.value)}
              />
            </label>
            <label className="catalog-filter-field">
              Product ID / SKU
              <Input
                placeholder="Product ID or SKU…"
                value={draft.identifier}
                onChange={(e) => update("identifier", e.target.value)}
              />
            </label>
          </div>
          {advanced && (
            <div className="advanced-filter-grid">
              {categoryFields.map((field, index) => {
                const options = categoryOptions(catalog, draft.levels, index);
                return (
                  <FilterSelect
                    key={field}
                    label={categoryLabels[index] ?? "Category"}
                    value={draft.levels[index] ?? "all"}
                    options={options.map((value) => ({ value, label: value }))}
                    disabled={options.length === 0}
                    onChange={(value) =>
                      update("levels", changeCategoryLevel(draft.levels, index, value))
                    }
                  />
                );
              })}
              <FilterSelect
                label="Brand"
                value={draft.brand}
                options={brands.map((value) => ({ value, label: value }))}
                onChange={(value) => update("brand", value)}
              />
              <FilterSelect
                label="Product Status"
                value={draft.status}
                options={[
                  { value: "Active", label: "Active" },
                  { value: "Inactive", label: "Inactive" },
                ]}
                onChange={(value) => update("status", value)}
              />
              <div className="catalog-filter-field">
                <span>Price Range (৳)</span>
                <div className="catalog-price-range">
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    aria-label="Minimum price"
                    placeholder="Min"
                    value={draft.minPrice}
                    onChange={(e) => update("minPrice", e.target.value)}
                  />
                  <span>–</span>
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    aria-label="Maximum price"
                    placeholder="Max"
                    value={draft.maxPrice}
                    onChange={(e) => update("maxPrice", e.target.value)}
                  />
                </div>
              </div>
              <FilterSelect
                label="Stock Availability"
                value={draft.stock}
                options={[
                  { value: "in", label: "In stock" },
                  { value: "out", label: "Out of stock" },
                ]}
                onChange={(value) => update("stock", value)}
              />
            </div>
          )}
          <div className="catalog-filter-actions">
            <Button type="submit" size="sm">
              <Search />
              Search
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={reset}>
              <RotateCcw />
              Reset Filters
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              title="Clear all filters"
              onClick={reset}
            >
              <X />
              Clear All
            </Button>
            {changed && <span className="catalog-pending">Filters not applied</span>}
          </div>
          {error && (
            <p className="limit-notice" role="alert">
              {error}
            </p>
          )}
        </form>
        <section className="advanced-catalog-results" aria-label="Catalog products">
          <div className="catalog-result-count">
            <span>{results.length} products found</span>
            <span>13 main categories · Sample hierarchy</span>
          </div>
          {full && !replaceId && (
            <p className="limit-notice" role="alert">
              Maximum of 18 products reached. Deselect a product to make room.
            </p>
          )}
          <div className="catalog-product-grid">
            {visible.map((product) => {
              const selected = ids.includes(product.id);
              const disabled = !selected && full && !replaceId;
              return (
                <article
                  className={`catalog-product-card ${selected ? "is-selected" : ""}`}
                  key={product.id}
                >
                  <div className="catalog-card-top">
                    {!replaceId && (
                      <Checkbox
                        aria-label={`Select ${product.name}`}
                        checked={selected}
                        disabled={disabled}
                        onCheckedChange={(value) =>
                          value === true ? onSelect(product) : onDeselect(product.id)
                        }
                      />
                    )}
                    <span
                      className={`catalog-status ${product.status === "Inactive" ? "inactive" : ""}`}
                    >
                      {product.status}
                    </span>
                    {selected && (
                      <span className="catalog-selected-mark">
                        <Check />
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="catalog-card-product">
                    <img src={product.image} alt={product.name} loading="lazy" />
                    <div>
                      <h3>{product.name}</h3>
                      <p className="product-sku">
                        ID: {product.id} · SKU: {product.sku}
                      </p>
                      <p className="catalog-brand">{product.brand}</p>
                    </div>
                  </div>
                  <dl className="catalog-category-path">
                    {categoryFields.map((field, index) =>
                      product[field] ? (
                        <div key={field}>
                          <dt>{categoryLabels[index]}</dt>
                          <dd>{product[field]}</dd>
                        </div>
                      ) : null,
                    )}
                  </dl>
                  <div className="catalog-merchandising">
                    <div>
                      <span>Regular Price</span>
                      <strong
                        className={product.salePrice !== null ? "catalog-regular-discount" : ""}
                      >
                        {money(product.price)}
                      </strong>
                    </div>
                    <div>
                      <span>Sale Price</span>
                      <strong>{product.salePrice === null ? "—" : money(product.salePrice)}</strong>
                    </div>
                    <div>
                      <span>Stock Status</span>
                      <strong
                        className={product.stock === 0 ? "catalog-out-stock" : "catalog-in-stock"}
                      >
                        {product.stock === 0 ? "Out of stock" : `In stock · ${product.stock}`}
                      </strong>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="catalog-add-button"
                    variant={selected ? "secondary" : "outline"}
                    disabled={selected || disabled}
                    aria-label={`${replaceId ? "Replace with" : "Add"} ${product.name}`}
                    onClick={() => onSelect(product)}
                  >
                    {selected ? (
                      <>
                        <Check />
                        Selected
                      </>
                    ) : replaceId ? (
                      <>
                        <ArrowLeftRight />
                        Replace product
                      </>
                    ) : (
                      <>
                        <Plus />
                        Add to Trending Now
                      </>
                    )}
                  </Button>
                </article>
              );
            })}
          </div>
          {results.length === 0 && (
            <div className="empty-state">
              <Package />
              <h3>No products found</h3>
              <Button variant="outline" onClick={reset}>
                <RotateCcw />
                Reset Filters
              </Button>
            </div>
          )}
          <div className="catalog-pagination">
            <span>
              Showing {results.length ? (page - 1) * 6 + 1 : 0}–{Math.min(page * 6, results.length)}{" "}
              of {results.length}
            </span>
            <div className="pagination">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Previous catalog page"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft />
              </Button>
              <span>
                {page} / {pages}
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Next catalog page"
                disabled={page === pages}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        </section>
      </div>
      <div className="modal-footer">
        <span role="status">
          <strong>
            Selected Products: {ids.length} / {MAX_TRENDING}
          </strong>
          <small>{Math.max(0, MAX_TRENDING - ids.length)} slots available</small>
        </span>
        <Button onClick={onDone}>
          Done
          <Check />
        </Button>
      </div>
    </DialogContent>
  );
}
