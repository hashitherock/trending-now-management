import { useId, useState, type ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  GripVertical,
  LayoutGrid,
  List,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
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
import { categories, type Product } from "@/lib/trending-catalog";
import { MAX_TRENDING } from "@/lib/trending-rules";

const money = (price: number) => `৳ ${price.toLocaleString("en-BD")}`;

function SortableProduct({
  product,
  grid,
  children,
}: {
  product: Product;
  grid: boolean;
  children: (handle: ReactNode) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: product.id,
  });
  const handle = (
    <Button
      variant="ghost"
      size="icon"
      className="sort-handle"
      {...attributes}
      {...listeners}
      aria-label={`Drag ${product.name}`}
      title={`Reorder ${product.name}`}
    >
      <GripVertical />
    </Button>
  );
  const style = { transform: CSS.Transform.toString(transform), transition };
  return grid ? (
    <article
      ref={setNodeRef}
      style={style}
      className={`product-tile ${isDragging ? "sorting-product" : ""}`}
    >
      {children(handle)}
    </article>
  ) : (
    <tr ref={setNodeRef} style={style} className={isDragging ? "sorting-product" : ""}>
      {children(handle)}
    </tr>
  );
}

export function SelectedTrendingProducts({
  products,
  onAdd,
  onReplace,
  onRemove,
  onMove,
}: {
  products: Product[];
  onAdd: () => void;
  onReplace: (id: string) => void;
  onRemove: (ids: string[]) => void;
  onMove: (id: string, position: number) => void;
}) {
  const dndId = useId();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"list" | "grid">("list");
  const [checked, setChecked] = useState<string[]>([]);
  const [detail, setDetail] = useState<Product | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const selectedIds = checked.filter((id) => products.some((product) => product.id === id));
  const allChecked = products.length > 0 && selectedIds.length === products.length;
  const filtered = products.filter(
    (product) =>
      (category === "all" || product.category === category) &&
      `${product.name} ${product.id} ${product.sku}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 6));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * 6, currentPage * 6);
  function toggle(id: string) {
    setChecked((previous) =>
      previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id],
    );
  }
  function selectAll(value: boolean) {
    setChecked(value ? products.map((product) => product.id) : []);
  }
  function dragEnd(event: DragEndEvent) {
    if (!event.over || event.active.id === event.over.id) return;
    const position = products.findIndex((product) => product.id === String(event.over?.id));
    if (position >= 0) onMove(String(event.active.id), position + 1);
  }
  function positionControl(product: Product) {
    return (
      <Select
        value={String(products.findIndex((value) => value.id === product.id) + 1)}
        onValueChange={(value) => onMove(product.id, Number(value))}
      >
        <SelectTrigger
          aria-label={`Display position for ${product.name}`}
          className="position-select"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {products.map((value, index) => (
            <SelectItem key={value.id} value={String(index + 1)}>
              {index + 1}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }
  function actions(product: Product) {
    return (
      <div className="row-actions">
        <Button
          variant="ghost"
          size="icon"
          title={`View ${product.name}`}
          aria-label={`View ${product.name}`}
          onClick={() => setDetail(product)}
        >
          <Eye />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title={`Replace ${product.name}`}
          aria-label={`Replace ${product.name}`}
          onClick={() => onReplace(product.id)}
        >
          <ArrowLeftRight />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="remove-button"
          title={`Remove ${product.name}`}
          aria-label={`Remove ${product.name}`}
          onClick={() => onRemove([product.id])}
        >
          <Trash2 />
        </Button>
      </div>
    );
  }
  return (
    <>
      <section className="products-section" aria-label="Selected trending products">
        <div className="section-heading">
          <div>
            <div className="section-title">
              <h2>Selected Trending Products</h2>
              <span className="count-badge">{products.length} products</span>
            </div>
            <p>Trending Now collection</p>
          </div>
          <Button onClick={onAdd} disabled={products.length >= MAX_TRENDING}>
            <Plus />
            Add Products
          </Button>
        </div>
        <div className="table-filters">
          <div className="search-field">
            <Search />
            <input
              aria-label="Search selected products"
              placeholder="Search by product name, ID or SKU..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="All Categories" className="category-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="filter-end">
            <div className="view-switch">
              <Button
                variant="ghost"
                size="icon"
                aria-label="List view"
                title="List view"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <List />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Grid view"
                title="Grid view"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                <LayoutGrid />
              </Button>
            </div>
          </div>
        </div>
        <div className="selection-toolbar">
          <label className="select-all-label">
            <Checkbox
              aria-label="Select all trending products"
              checked={allChecked ? true : selectedIds.length > 0 ? "indeterminate" : false}
              disabled={!products.length}
              onCheckedChange={(value) => selectAll(value === true)}
            />
            Select All<span className="selection-total">{selectedIds.length} selected</span>
          </label>
          <div className="selection-commands">
            <Button
              variant="outline"
              size="sm"
              disabled={!selectedIds.length}
              onClick={() => onRemove(selectedIds)}
            >
              <Trash2 />
              Bulk Remove
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="clear-trending-button"
              disabled={!products.length}
              onClick={() => onRemove(products.map((product) => product.id))}
            >
              <Trash2 />
              Clear All Trending Products
            </Button>
            {selectedIds.length > 0 && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Clear selection"
                title="Clear selection"
                onClick={() => setChecked([])}
              >
                <X />
              </Button>
            )}
          </div>
        </div>
        {visible.length === 0 ? (
          <div className="empty-state">
            <Package />
            <h3>{products.length ? "No matching products" : "Your collection is empty"}</h3>
            <p>
              {products.length
                ? "Try a different search or category."
                : "Select your first product from the catalog."}
            </p>
          </div>
        ) : (
          <DndContext
            id={dndId}
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={dragEnd}
          >
            <SortableContext
              items={visible.map((product) => product.id)}
              strategy={view === "list" ? verticalListSortingStrategy : rectSortingStrategy}
            >
              {view === "list" ? (
                <div className="table-wrap">
                  <table className="product-table selected-management-table">
                    <thead>
                      <tr>
                        <th aria-label="Sorting and selection" />
                        <th>Serial Number</th>
                        <th>Product Image</th>
                        <th>Product Name</th>
                        <th>Product ID / SKU</th>
                        <th>Main Category</th>
                        <th>Subcategory</th>
                        <th>Brand</th>
                        <th>Regular Price</th>
                        <th>Sale Price</th>
                        <th>Display Position</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((product, index) => (
                        <SortableProduct key={product.id} product={product} grid={false}>
                          {(handle) => (
                            <>
                              <td>
                                <div className="row-selection">
                                  {handle}
                                  <Checkbox
                                    aria-label={`Select ${product.name}`}
                                    checked={selectedIds.includes(product.id)}
                                    onCheckedChange={() => toggle(product.id)}
                                  />
                                </div>
                              </td>
                              <td className="order-number">{(currentPage - 1) * 6 + index + 1}</td>
                              <td>
                                <img
                                  className="product-thumb"
                                  src={product.image}
                                  alt={product.name}
                                />
                              </td>
                              <td>
                                <div className="product-name">{product.name}</div>
                              </td>
                              <td>
                                <div>{product.id}</div>
                                <div className="product-sku">{product.sku}</div>
                              </td>
                              <td className="product-category">
                                {product.category || "Uncategorized"}
                              </td>
                              <td>
                                <div className="product-subcategory">
                                  {product.subcategory || "—"}
                                </div>
                              </td>
                              <td>{product.brand}</td>
                              <td className="price">{money(product.price)}</td>
                              <td className="price">
                                {product.salePrice === null ? "—" : money(product.salePrice)}
                              </td>
                              <td>{positionControl(product)}</td>
                              <td>
                                <span
                                  className={`catalog-status ${product.status === "Inactive" ? "inactive" : ""}`}
                                >
                                  {product.status}
                                </span>
                              </td>
                              <td>{actions(product)}</td>
                            </>
                          )}
                        </SortableProduct>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="product-grid selected-management-grid">
                  {visible.map((product) => (
                    <SortableProduct key={product.id} product={product} grid>
                      {(handle) => (
                        <>
                          <div className="tile-selection">
                            {handle}
                            <Checkbox
                              aria-label={`Select ${product.name}`}
                              checked={selectedIds.includes(product.id)}
                              onCheckedChange={() => toggle(product.id)}
                            />
                            <span
                              className={`catalog-status ${product.status === "Inactive" ? "inactive" : ""}`}
                            >
                              {product.status}
                            </span>
                          </div>
                          <img src={product.image} alt={product.name} />
                          <div className="product-name">{product.name}</div>
                          <div className="product-sku">
                            ID: {product.id} · {product.sku}
                          </div>
                          <div className="product-subcategory">
                            {product.category || "Uncategorized"}
                            {product.subcategory && ` › ${product.subcategory}`}
                          </div>
                          <div className="product-subcategory">{product.brand}</div>
                          <div className="tile-bottom">
                            <span className="price">
                              {money(product.salePrice ?? product.price)}
                            </span>
                            {positionControl(product)}
                          </div>
                          <div className="tile-bottom">
                            {product.salePrice !== null && (
                              <span className="product-sku">Regular: {money(product.price)}</span>
                            )}
                            {actions(product)}
                          </div>
                        </>
                      )}
                    </SortableProduct>
                  ))}
                </div>
              )}
            </SortableContext>
          </DndContext>
        )}
        <div className="table-footer">
          <span>
            Showing {filtered.length ? (currentPage - 1) * 6 + 1 : 0}–
            {Math.min(currentPage * 6, filtered.length)} of {filtered.length} products
          </span>
          <div className="pagination">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <ChevronLeft />
            </Button>
            {Array.from({ length: pages }, (_, index) => (
              <Button
                key={index}
                variant="ghost"
                size="icon"
                className={currentPage === index + 1 ? "current-page" : ""}
                aria-label={`Page ${index + 1}`}
                onClick={() => setPage(index + 1)}
              >
                {index + 1}
              </Button>
            ))}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next page"
              disabled={currentPage === pages}
              onClick={() => setPage(currentPage + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </section>
      <Dialog
        open={detail !== null}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <DialogContent className="product-detail-dialog">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>{detail.name}</DialogTitle>
                <DialogDescription>
                  ID: {detail.id} · SKU: {detail.sku}
                </DialogDescription>
              </DialogHeader>
              <div className="product-detail-body">
                <img src={detail.image} alt={detail.name} />
                <dl>
                  {[
                    ["Main Category", detail.category || "Uncategorized"],
                    ["Subcategory", detail.subcategory || "—"],
                    ["3rd Level Category", detail.level3 || "—"],
                    ["4th Level Category", detail.level4 || "—"],
                    ["Brand", detail.brand],
                    ["Regular Price", money(detail.price)],
                    ["Sale Price", detail.salePrice === null ? "—" : money(detail.salePrice)],
                    ["Status", detail.status],
                    ["Stock", detail.stock === 0 ? "Out of stock" : `${detail.stock} available`],
                    [
                      "Display Position",
                      String(products.findIndex((product) => product.id === detail.id) + 1),
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="confirm-actions">
                <Button variant="outline" onClick={() => setDetail(null)}>
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
