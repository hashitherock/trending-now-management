import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { catalog } from "@/lib/trending-catalog";
import type { Activity, UpdateSummary } from "@/lib/daily-updates";

const name = (id: string) => catalog.find((product) => product.id === id)?.name ?? id;
function ProductNames({ ids }: { ids: string[] }) {
  return ids.length ? <ul className="update-names">{ids.map((id) => <li key={id}>{name(id)}</li>)}</ul> : <span className="text-muted-foreground">None</span>;
}

export function PublishConfirmation({ open, onOpenChange, summary, onPublish }: { open: boolean; onOpenChange: (open: boolean) => void; summary: UpdateSummary; onPublish: () => void }) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="daily-publish-dialog">
      <DialogHeader><DialogTitle>Publish Trending Now?</DialogTitle><DialogDescription>The storefront will display this selection in the order below.</DialogDescription></DialogHeader>
      <div className="daily-publish-body">
        <dl className="update-counts">
          <div><dt>Total Selected Products</dt><dd>{summary.order.length}</dd></div>
          <div><dt>Newly Added Products</dt><dd>{summary.added.length}</dd></div>
          <div><dt>Removed Products</dt><dd>{summary.removed.length}</dd></div>
          <div><dt>Replaced Products</dt><dd>{summary.replaced.length}</dd></div>
        </dl>
        <div className="update-details"><section><h3>Newly Added Products</h3><ProductNames ids={summary.added} /></section><section><h3>Removed Products</h3><ProductNames ids={summary.removed} /></section></div>
        <section><h3>Replaced Products</h3>{summary.replaced.length ? <ul className="update-names">{summary.replaced.map((pair) => <li key={pair.from}>{name(pair.from)} → {name(pair.to)}</li>)}</ul> : <span className="text-muted-foreground">None</span>}</section>
        <section><h3>Current Display Order</h3><ol className="publish-order">{summary.order.map((id) => <li key={id}>{name(id)}</li>)}</ol>{!summary.order.length && <p>No products selected. Publishing will clear the storefront.</p>}</section>
      </div>
      <div className="confirm-actions"><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={onPublish}>Confirm Publish</Button></div>
    </DialogContent>
  </Dialog>;
}

export function UpdateHistory({ history }: { history: Activity[] }) {
  return <section className="daily-history" aria-label="Update History">
    <div className="daily-history-heading"><h2><History />Update History</h2><span>{history.length} {history.length === 1 ? "publication" : "publications"}</span></div>
    {!history.length ? <p className="text-muted-foreground">No updates published yet.</p> : <div className="history-scroll"><table className="history-table"><thead><tr>{["Date", "Time", "Previous Product Count", "New Product Count", "Added Products", "Removed Products", "Updated By"].map((title) => <th key={title}>{title}</th>)}</tr></thead><tbody>{history.map((entry, index) => <tr key={`${entry.timestamp}-${index}`}><td>{new Date(entry.timestamp).toLocaleDateString("en-GB")}</td><td>{new Date(entry.timestamp).toLocaleTimeString("en-GB")}</td><td>{entry.previousCount}</td><td>{entry.newCount}</td><td><ProductNames ids={entry.added} /></td><td><ProductNames ids={entry.removed} /></td><td>{entry.updatedBy}</td></tr>)}</tbody></table></div>}
  </section>;
}