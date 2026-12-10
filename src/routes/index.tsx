import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Eye,
  FolderTree,
  Home,
  LayoutDashboard,
  Menu,
  Package,
  Save,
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
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDailyUpdates } from "@/hooks/use-daily-updates";
import { recordReplacement, summarizeUpdate } from "@/lib/daily-updates";
import { PublishConfirmation, UpdateHistory } from "@/components/daily-update-management";
import { ProductSelection } from "@/components/product-selection";
import { SelectedTrendingProducts } from "@/components/selected-trending-products";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { catalog, categories, type Product } from "@/lib/trending-catalog";
import {
  addTrending,
  belowRecommended,
  moveTrending,
  removeTrending,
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

const money = (price: number) => `৳ ${price.toLocaleString("en-BD")}`;

function TrendingManagement() {
  const { state, ids, setIds, pairs, setPairs, ready, storageError, save: saveDraft, publish, reset } = useDailyUpdates();
  const [publishOpen, setPublishOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"draft" | "published">("draft");
  const [collapsed, setCollapsed] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [removeIds, setRemoveIds] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const updated = state.savedAt ? new Date(state.savedAt) : null;
  const savedIds = state.savedIds;
  const unpublished = JSON.stringify(ids) !== JSON.stringify(state.publishedIds);
  const previewIds = previewMode === "draft" ? ids : state.publishedIds;
  const publishSummary = summarizeUpdate(state.publishedIds, ids, pairs);
  function openPreview(mode: "draft" | "published") {
    setPreviewMode(mode);
    setPreviewOpen(true);
  }
  const products = selectedProducts(ids, catalog);
  const dirty = JSON.stringify(ids) !== JSON.stringify(savedIds);
  const warning = belowRecommended(ids);
  const covered = new Set(
    products.map((p) => p.category).filter((value) => categories.includes(value)),
  ).size;
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  function openCatalog(id: string | null = null) {
    setReplaceId(id);
    setCatalogOpen(true);
  }
  function selectProduct(product: Product) {
    if (replaceId) {
      if (!ids.includes(replaceId) || ids.includes(product.id)) return;
      setIds((previous) => replaceTrending(previous, replaceId, product.id));
      setPairs((previous) => recordReplacement(previous, replaceId, product.id));
      setCatalogOpen(false);
      setToast("Product replaced. Save changes when you’re ready.");
    } else {
      setIds((previous) => addTrending(previous, product.id));
    }
  }
  function save() {
    saveDraft();
    setToast("Draft saved. Publish when you’re ready to update the storefront.");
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
          " · Last saved"
        : "09:30 AM · Sample collection",
      icon: CalendarDays,
      date: true,
    },
    {
      label: "Products in Catalog",
      value: catalog.length,
      note: "Sample products · Official categories",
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
            <Button variant="ghost" className="topbar-title" onClick={() => openPreview("published")}>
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
            <div className="heading-actions daily-actions">
              <Button variant="outline" onClick={() => openPreview("draft")} disabled={!ready}><Eye />Preview Frontend</Button>
              <Button variant="outline" onClick={save} disabled={!ready || !dirty}><Save />Save Changes</Button>
              <Button onClick={() => setPublishOpen(true)} disabled={!ready || !unpublished}><Upload />Publish Trending Now</Button>
              <Button variant="outline" disabled={!ready || !dirty} onClick={() => { reset(); setToast("Changes reset to your last saved draft."); }}><Undo2 />Reset Changes</Button>
              <Button variant="ghost" disabled={!ready || !dirty} onClick={() => { reset(); setCatalogOpen(false); setPublishOpen(false); setPreviewOpen(false); setRemoveIds([]); setToast("Editing canceled. Last saved draft restored."); }}><X />Cancel</Button>
            </div>
          </div>
          {storageError && <p className="daily-storage-warning" role="alert">{storageError}</p>}
          <div className="daily-status"><span>{dirty ? "Unsaved draft" : "Draft saved"}</span><span>{unpublished ? "Unpublished changes" : "Storefront up to date"}</span><Button variant="link" size="sm" onClick={() => openPreview("published")}>View published storefront<ArrowUpRight /></Button></div>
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
          <SelectedTrendingProducts
            products={products}
            onAdd={() => openCatalog()}
            onReplace={openCatalog}
            onRemove={setRemoveIds}
            onMove={(id, position) => {
              setIds((previous) => moveTrending(previous, id, position));
              setToast("Display order updated.");
            }}
          />
          <UpdateHistory history={state.history} />
          <footer className="page-footnote">
            <span>
              <ShieldCheck />
              {dirty ? "You have unsaved changes." : "All changes saved."} Browser-only demo.
            </span>
            {dirty ? (
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  reset();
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
        <ProductSelection
          key={catalogOpen ? "open" : "closed"}
          ids={ids}
          replaceId={replaceId}
          onSelect={selectProduct}
          onDeselect={(id) => {
            setIds((previous) => previous.filter((value) => value !== id));
          }}
          onDone={() => setCatalogOpen(false)}
        />
      </Dialog>
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="preview-dialog">
          <div className="preview-store-header">
            <div className="logo">SHOLOK</div>
            <span>Shopping</span>
            <span>{previewMode === "draft" ? "Draft preview" : "Published storefront"}</span>
          </div>
          <div className="preview-body">
            <DialogHeader className="preview-title">
              <DialogTitle className="flex items-center gap-2">
                <TrendingUp />
                Trending Now
              </DialogTitle>
              <DialogDescription className="sr-only">
                {previewMode === "draft" ? "Draft products in display order." : "Latest published products in display order."}
              </DialogDescription>
            </DialogHeader>
            <div className="preview-grid">
              {selectedProducts(previewIds, catalog).map((product) => (
                <div className="store-product" key={product.id}>
                  <img src={product.image} alt={product.name} />
                  <div className="product-subcategory">{product.category || "Uncategorized"}</div>
                  <div className="product-name">{product.name}</div>
                  <div className="price">{money(product.price)}</div>
                </div>
              ))}
            </div>
            {previewIds.length === 0 && (
              <div className="empty-state">
                <ShoppingBag />
                <h3>No trending products selected</h3>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <span>
              {previewIds.length} handpicked products · {previewMode === "draft" ? "Draft preview" : "Published"}
            </span>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Back to management
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <PublishConfirmation open={publishOpen} onOpenChange={setPublishOpen} summary={publishSummary} onPublish={() => { publish(); setPublishOpen(false); setToast("Trending Now published. The storefront is up to date."); }} />
      <Dialog
        open={removeIds.length > 0}
        onOpenChange={(open) => {
          if (!open) setRemoveIds([]);
        }}
      >
        <DialogContent className="confirm-dialog">
          <DialogHeader>
            <DialogTitle>
              {removeIds.length === ids.length
                ? "Clear all trending products?"
                : `Remove ${removeIds.length === 1 ? "this product" : `${removeIds.length} products`}?`}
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
                setIds((previous) => removeTrending(previous, removeIds));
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
