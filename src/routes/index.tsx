import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Eye,
  FolderTree,
  Home,
  LayoutDashboard,
  LayoutGrid,
  List,
  Menu,
  Package,
  Plus,
  Save,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  Tag,
  Trash2,
  TrendingUp,
  Users,
  X,
  CalendarDays,
  AlertTriangle,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { catalog, categories, initialSelection, type Product } from "@/lib/trending-catalog";
import {
  addTrending,
  belowRecommended,
  MAX_TRENDING,
  replaceTrending,
  selectedProducts,
} from "@/lib/trending-rules";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Trending Now Management | SHOLOK Admin" },
      {
        name: "description",
        content:
          "Curate the SHOLOK Shopping Trending Now collection. Manually select, replace, and manage products across 13 categories.",
      },
      { property: "og:title", content: "Trending Now Management | SHOLOK Admin" },
      {
        property: "og:description",
        content: "The dedicated SHOLOK admin workspace for a handpicked Trending Now collection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TrendingManagement,
});

function CategoryFilter({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger aria-label={placeholder} className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{placeholder}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
const money = (price: number) => `৳ ${price.toLocaleString("en-BD")}`;
const unique = (values: string[]) => [...new Set(values)];

function TrendingManagement() {
  const [ids, setIds] = useState(initialSelection);
  const [savedIds, setSavedIds] = useState(initialSelection);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"list" | "grid">("list");
  const [checked, setChecked] = useState<string[]>([]);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [removeIds, setRemoveIds] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [updated, setUpdated] = useState<Date | null>(null);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [levels, setLevels] = useState(["all", "all", "all", "all"]);
  const products = selectedProducts(ids, catalog);
  const dirty = JSON.stringify(ids) !== JSON.stringify(savedIds);
  const warning = belowRecommended(ids);
  const filtered = products.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 6));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * 6, currentPage * 6);
  const covered = new Set(products.map((p) => p.category)).size;
  const fields = ["category", "subcategory", "level3", "level4"] as const;
  const available = catalog.filter(
    (p) =>
      fields.every((field, i) => levels[i] === "all" || levels[i] === p[field]) &&
      `${p.name} ${p.sku}`.toLowerCase().includes(catalogSearch.toLowerCase()),
  );
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  function openCatalog(id: string | null = null) {
    setReplaceId(id);
    setLevels(["all", "all", "all", "all"]);
    setCatalogSearch("");
    setCatalogOpen(true);
  }
  function selectProduct(product: Product) {
    if (replaceId) {
      setIds((previous) => replaceTrending(previous, replaceId, product.id));
      setCatalogOpen(false);
      setToast("Product replaced. Save changes when you’re ready.");
    } else {
      setIds((previous) => addTrending(previous, product.id));
    }
  }
  function save() {
    setSavedIds([...ids]);
    setUpdated(new Date());
    setToast("Trending Now changes saved for this session.");
  }
  function setLevel(index: number, value: string) {
    setLevels((previous) =>
      previous.map((item, i) => (i === index ? value : i > index ? "all" : item)),
    );
  }
  function toggleChecked(id: string) {
    setChecked((previous) =>
      previous.includes(id) ? previous.filter((x) => x !== id) : [...previous, id],
    );
  }
  function actions(product: Product) {
    return (
      <div className="row-actions">
        <Button
          variant="ghost"
          size="icon"
          title={`Replace ${product.name}`}
          aria-label={`Replace ${product.name}`}
          onClick={() => openCatalog(product.id)}
        >
          <ArrowLeftRight />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="remove-button"
          title={`Remove ${product.name}`}
          aria-label={`Remove ${product.name}`}
          onClick={() => setRemoveIds([product.id])}
        >
          <Trash2 />
        </Button>
      </div>
    );
  }
  const summary = [
    {
      label: "Total Trending Products",
      value: ids.length,
      suffix: "/ 18",
      note: warning ? "Below recommended minimum" : "Within recommended range",
      icon: TrendingUp,
      good: !warning,
    },
    {
      label: "Available Product Slots",
      value: 18 - ids.length,
      suffix: "slots",
      note: "Room for more great finds",
      icon: Boxes,
    },
    {
      label: "Main Categories Covered",
      value: covered,
      suffix: "/ 13",
      note: "A diverse product collection",
      icon: FolderTree,
    },
    {
      label: "Last Updated Date",
      value: updated
        ? updated.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        : "07 Dec 2026",
      note: updated
        ? updated.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) +
          " · This session"
        : "09:30 AM · Sample collection",
      icon: CalendarDays,
      date: true,
    },
    {
      label: "Products in Catalog",
      value: catalog.length,
      note: "Across all 13 main categories",
      icon: Package,
    },
  ];
  return (
    <div className={`admin-shell ${collapsed ? "collapsed" : ""}`}>
      <aside className="sidebar" aria-label="Admin sidebar">
        <div className="brand-block">
          <div className="logo">SHOLOK</div>
          <div className="brand-subtitle">ADMIN PANEL</div>
        </div>
        <nav className="sidebar-nav">
          <p className="nav-label">WORKSPACE</p>
          <div className="nav-item" title="Dashboard">
            <LayoutDashboard />
            <span>Dashboard</span>
          </div>
          <div className="nav-item parent" title="Product Management">
            <Package />
            <span>Product Management</span>
            <ChevronDown className="nav-chevron" />
          </div>
          <div className="nav-item nav-child" title="All Products">
            <span>All Products</span>
            {collapsed && <Package />}
          </div>
          <div className="nav-item nav-child" title="Categories">
            <span>Categories</span>
            {collapsed && <FolderTree />}
          </div>
          <Link
            to="/"
            className="nav-item nav-child active"
            aria-current="page"
            title="Trending Now"
          >
            <TrendingUp />
            <span>Trending Now</span>
            <span className="nav-count">{ids.length}</span>
          </Link>
          <div className="nav-item" title="Orders">
            <ShoppingCart />
            <span>Orders</span>
          </div>
          <div className="nav-item" title="Customers">
            <Users />
            <span>Customers</span>
          </div>
          <div className="nav-item" title="Offers & Promotions">
            <Tag />
            <span>Offers & Promotions</span>
          </div>
          <div className="nav-item" title="Reports & Analytics">
            <ClipboardList />
            <span>Reports & Analytics</span>
          </div>
          <p className="nav-label second">PREFERENCES</p>
          <div className="nav-item" title="Settings">
            <Settings />
            <span>Settings</span>
          </div>
          <div className="nav-item" title="Help & Support">
            <CircleHelp />
            <span>Help & Support</span>
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className="store-label">
            <Store />
            <div>
              Sholok Shopping<small>Sample store</small>
            </div>
            <span className="store-status" />
          </div>
        </div>
      </aside>
      <div className="admin-main">
        <header className="topbar">
          <div className="topbar-left">
            <Button
              variant="ghost"
              size="icon"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
            >
              <Menu />
            </Button>
            <span className="topbar-title">Your store, at a glance.</span>
          </div>
          <div className="topbar-right">
            <Button variant="ghost" className="topbar-title" onClick={() => setPreviewOpen(true)}>
              View store <ArrowUpRight />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="topbar-icon"
              aria-label="Notifications"
              title="Notifications"
              onClick={() => setToast("You’re all caught up. No new notifications.")}
            >
              <Bell />
              <span className="notification-dot" />
            </Button>
            <span className="topbar-divider" />
            <div className="user-profile">
              <div className="avatar">SA</div>
              <div>
                <div className="user-name">Store Admin</div>
                <div className="user-role">Administrator</div>
              </div>
            </div>
          </div>
        </header>
        <main className="workspace">
          <div className="breadcrumb">
            <Home />
            <span>Admin</span>
            <ChevronRight />
            <span>Product Management</span>
            <ChevronRight />
            <span className="current">Trending Now</span>
          </div>
          <div className="page-heading">
            <div>
              <div className="title-line">
                <h1>Trending Now Management</h1>
                <span className="manual-badge">
                  <SlidersHorizontal />
                  Manually curated
                </span>
              </div>
              <p>A handpicked collection. The right products, in the spotlight.</p>
            </div>
            <div className="heading-actions">
              <Button variant="outline" onClick={() => setPreviewOpen(true)}>
                <Eye />
                Preview on Store
              </Button>
              <Button onClick={save} disabled={!dirty}>
                <Save />
                Save Changes
              </Button>
            </div>
          </div>
          <section className="summary-grid" aria-label="Trending Now summary">
            {summary.map((item) => (
              <div className="summary-card" key={item.label}>
                <div className="summary-top">
                  <span className="summary-label">{item.label}</span>
                  <span className="summary-icon">
                    <item.icon />
                  </span>
                </div>
                <div className={`summary-value ${item.date ? "date" : ""}`}>
                  {item.value}
                  {item.suffix && <small>{item.suffix}</small>}
                </div>
                <div className={`summary-note ${item.good ? "good" : ""}`}>
                  {item.good && "↗ "}
                  {item.note}
                </div>
              </div>
            ))}
          </section>
          <div className={`selection-health ${warning ? "warning" : ""}`} role="status">
            {warning ? <AlertTriangle /> : <CheckCircle2 />}
            <div className="health-text">
              <strong>
                {warning
                  ? "Your collection needs a few more products"
                  : ids.length === 18
                    ? "Your collection is full"
                    : "Your trending collection is looking good"}
              </strong>
              <p>
                {warning
                  ? `Select ${12 - ids.length} more product${12 - ids.length === 1 ? "" : "s"} to reach the recommended minimum of 12.`
                  : `You have ${ids.length} products selected. Keep your collection between 12 and 18 products for the best storefront experience.`}
              </p>
            </div>
            <div className="health-meter">
              <div className="health-meter-label">
                <span>Collection capacity</span>
                <span>{ids.length} / 18</span>
              </div>
              <progress value={ids.length} max={18} aria-label="Collection capacity" />
            </div>
          </div>
          <section className="products-section" aria-label="Selected trending products">
            <div className="section-heading">
              <div>
                <div className="section-title">
                  <h2>Selected Trending Products</h2>
                  <span className="count-badge">{ids.length} products</span>
                </div>
                <p>Your handpicked products for the Trending Now section.</p>
              </div>
              <Button onClick={() => openCatalog()} disabled={ids.length >= MAX_TRENDING}>
                <Plus />
                Add Products
              </Button>
            </div>
            <div className="table-filters">
              <div className="search-field">
                <Search />
                <input
                  aria-label="Search selected products"
                  placeholder="Search by product name or SKU..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <CategoryFilter
                value={category}
                onChange={(value) => {
                  setCategory(value);
                  setPage(1);
                }}
                options={categories}
                placeholder="All Categories"
                className="category-select"
              />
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
            {checked.length > 0 && (
              <div className="bulk-bar">
                <span>{checked.length} selected</span>
                <Button variant="ghost" size="sm" onClick={() => setRemoveIds(checked)}>
                  <Trash2 />
                  Remove selected
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Clear selection"
                  onClick={() => setChecked([])}
                >
                  <X />
                </Button>
              </div>
            )}
            {visible.length === 0 ? (
              <div className="empty-state">
                <Package />
                <h3>{ids.length ? "No matching products" : "Your collection is empty"}</h3>
                <p>
                  {ids.length
                    ? "Try a different search or category."
                    : "Select your first product from the catalog."}
                </p>
              </div>
            ) : view === "list" ? (
              <div className="table-wrap">
                <table className="product-table">
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          className="table-check"
                          aria-label="Select all visible products"
                          checked={
                            visible.length > 0 && visible.every((p) => checked.includes(p.id))
                          }
                          onChange={(e) =>
                            setChecked(
                              e.target.checked
                                ? unique([...checked, ...visible.map((p) => p.id)])
                                : checked.filter((id) => !visible.some((p) => p.id === id)),
                            )
                          }
                        />
                      </th>
                      <th>PRODUCT</th>
                      <th>CATEGORY</th>
                      <th>PRICE</th>
                      <th>STOCK STATUS</th>
                      <th>POSITION</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <input
                            type="checkbox"
                            className="table-check"
                            aria-label={`Select ${product.name}`}
                            checked={checked.includes(product.id)}
                            onChange={() => toggleChecked(product.id)}
                          />
                        </td>
                        <td>
                          <div className="product-info">
                            <img className="product-thumb" src={product.image} alt={product.name} />
                            <div>
                              <div className="product-name">{product.name}</div>
                              <div className="product-sku">SKU: {product.sku}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="product-category">{product.category}</div>
                          <div className="product-subcategory">
                            {product.subcategory} › {product.level3}
                          </div>
                        </td>
                        <td className="price">{money(product.price)}</td>
                        <td>
                          <span className={`stock-badge ${product.stock === 0 ? "out" : ""}`}>
                            {product.stock ? "In stock" : "Out of stock"}
                          </span>
                        </td>
                        <td>
                          <span className="order-number">
                            {String(ids.indexOf(product.id) + 1).padStart(2, "0")}
                          </span>
                        </td>
                        <td>{actions(product)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="product-grid">
                {visible.map((product) => (
                  <div className="product-tile" key={product.id}>
                    <img src={product.image} alt={product.name} />
                    <div className="product-name">{product.name}</div>
                    <div className="product-subcategory">{product.category}</div>
                    <div className="tile-bottom">
                      <span className="price">{money(product.price)}</span>
                      {actions(product)}
                    </div>
                  </div>
                ))}
              </div>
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
                {Array.from({ length: pages }, (_, i) => (
                  <Button
                    variant="ghost"
                    size="icon"
                    key={i}
                    className={currentPage === i + 1 ? "current-page" : ""}
                    aria-label={`Page ${i + 1}`}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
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
          <footer className="page-footnote">
            <span>
              <ShieldCheck />
              {dirty ? "You have unsaved changes." : "All changes saved."} Sample session only.
            </span>
            {dirty ? (
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setIds([...savedIds]);
                  setChecked([]);
                  setToast("Unsaved changes discarded.");
                }}
              >
                <Undo2 />
                Discard changes
              </Button>
            ) : (
              <span>SHOLOK Shopping · Admin Panel</span>
            )}
          </footer>
        </main>
      </div>
      <Dialog open={catalogOpen} onOpenChange={setCatalogOpen}>
        <DialogContent className="catalog-dialog">
          <DialogHeader className="modal-header">
            <DialogTitle>
              {replaceId ? "Replace trending product" : "Add products to Trending Now"}
            </DialogTitle>
            <DialogDescription>
              {replaceId
                ? `Replacing ${catalog.find((p) => p.id === replaceId)?.name}.`
                : "Product catalog"}{" "}
              · {18 - ids.length} slots available
            </DialogDescription>
          </DialogHeader>
          <div className="catalog-controls">
            <div className="search-field">
              <Search />
              <input
                aria-label="Search catalog"
                placeholder="Search products or SKU..."
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
              />
            </div>
            <div className="level-filters">
              {fields.map((field, i) => {
                const options = unique(
                  catalog
                    .filter((p) =>
                      fields
                        .slice(0, i)
                        .every((parent, j) => levels[j] === "all" || levels[j] === p[parent]),
                    )
                    .map((p) => p[field]),
                );
                const label =
                  ["Main category", "Subcategory", "3rd level category", "4th level category"][i] ??
                  "Category";
                return (
                  <div key={field}>
                    <label>{label}</label>
                    <CategoryFilter
                      value={levels[i] ?? "all"}
                      onChange={(value) => setLevel(i, value)}
                      options={options}
                      placeholder={`All ${i === 0 ? "categories" : "options"}`}
                    />
                  </div>
                );
              })}
            </div>
            {!replaceId && ids.length >= 18 && (
              <div className="limit-notice" role="alert">
                Maximum of 18 products reached. Remove or replace a product to make room.
              </div>
            )}
          </div>
          <div className="catalog-results">
            <div className="catalog-result-count">
              {available.length} products found · {categories.length} main categories
            </div>
            {available.map((product) => (
              <div className="catalog-row" key={product.id}>
                <img className="product-thumb" src={product.image} alt={product.name} />
                <div className="catalog-info">
                  <div className="product-name">{product.name}</div>
                  <div className="product-subcategory">
                    {product.category} › {product.subcategory} › {product.level3} › {product.level4}
                  </div>
                  <div className="product-sku">{product.sku}</div>
                </div>
                <span className="price">{money(product.price)}</span>
                <Button
                  size="sm"
                  variant={ids.includes(product.id) ? "secondary" : "outline"}
                  disabled={ids.includes(product.id) || (!replaceId && ids.length >= 18)}
                  onClick={() => selectProduct(product)}
                  aria-label={`${replaceId ? "Replace with" : "Add"} ${product.name}`}
                >
                  {ids.includes(product.id) ? (
                    <>
                      <Check />
                      Selected
                    </>
                  ) : replaceId ? (
                    <>
                      <ArrowLeftRight />
                      Replace
                    </>
                  ) : (
                    <>
                      <Plus />
                      Add
                    </>
                  )}
                </Button>
              </div>
            ))}
            {available.length === 0 && (
              <div className="empty-state">
                <Search />
                <h3>No products found</h3>
                <p>Try another search or category.</p>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <span>
              <strong>{ids.length} / 18</strong> products selected
            </span>
            <Button onClick={() => setCatalogOpen(false)}>
              Done
              <Check />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="preview-dialog">
          <div className="preview-store-header">
            <div className="logo">SHOLOK</div>
            <span>Shopping</span>
            <span>Sample storefront · Saved collection</span>
          </div>
          <div className="preview-body">
            <DialogHeader className="preview-title">
              <DialogTitle className="flex items-center gap-2">
                <TrendingUp />
                Trending Now
              </DialogTitle>
              <DialogDescription className="sr-only">
                Saved manually selected products in the sample storefront.
              </DialogDescription>
            </DialogHeader>
            <div className="preview-grid">
              {selectedProducts(savedIds, catalog).map((product) => (
                <div className="store-product" key={product.id}>
                  <img src={product.image} alt={product.name} />
                  <div className="product-subcategory">{product.category}</div>
                  <div className="product-name">{product.name}</div>
                  <div className="price">{money(product.price)}</div>
                </div>
              ))}
            </div>
            {savedIds.length === 0 && (
              <div className="empty-state">
                <ShoppingBag />
                <h3>No trending products selected</h3>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <span>
              {savedIds.length} handpicked products{dirty ? " · Unsaved changes not shown" : ""}
            </span>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Back to management
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={removeIds.length > 0}
        onOpenChange={(open) => {
          if (!open) setRemoveIds([]);
        }}
      >
        <DialogContent className="confirm-dialog">
          <DialogHeader>
            <DialogTitle>
              Remove {removeIds.length === 1 ? "this product" : `${removeIds.length} products`}?
            </DialogTitle>
            <DialogDescription>
              These products will be removed from your Trending Now selection. The catalog will not
              be affected.
            </DialogDescription>
          </DialogHeader>
          <div className="confirm-actions">
            <Button variant="outline" onClick={() => setRemoveIds([])}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setIds((previous) => previous.filter((id) => !removeIds.includes(id)));
                setChecked((previous) => previous.filter((id) => !removeIds.includes(id)));
                setRemoveIds([]);
                setToast("Products removed from your selection.");
              }}
            >
              <Trash2 />
              Remove
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 />
          {toast}
        </div>
      )}
    </div>
  );
}
