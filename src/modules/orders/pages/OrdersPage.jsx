// Sales Invoices page — server-side paginated, filtered, and aggregated so it stays
// fast with thousands of orders. Stat cards + date range + debounced search + status
// filter + pagination all hit the backend.
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiFileText,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiPrinter,
  FiX,
  FiSlash,
} from "react-icons/fi";
import { PageHeader, Card, Button, Spinner, ExportButton } from "../../../components";
import { usePermissions } from "../../../app/store/permissionStore";
import { useOrders, useOrderStats, useOrderStatus } from "../hooks/useOrders";
import "./OrdersPage.css";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Date range presets → ISO `from` value.
const RANGES = [
  { label: "Last 30 Days", value: "30" },
  { label: "Last 90 Days", value: "90" },
  { label: "Last 365 Days", value: "365" },
  { label: "All Time", value: "all" },
  { label: "Custom Range", value: "custom" },
];

const STATUSES = [
  { label: "All Statuses", value: "" },
  { label: "New", value: "new" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Processing", value: "processing" },
  { label: "Dispatched", value: "dispatched" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

// Payment buckets (computed server-side from grandTotal vs amountPaid).
const PAYMENTS = [
  { label: "All Payments", value: "" },
  { label: "Paid", value: "paid" },
  { label: "Partially Paid", value: "partial" },
  { label: "Unpaid", value: "unpaid" },
];

const EXPORT_COLUMNS = [
  { header: "Date", value: (r) => new Date(r.createdAt).toLocaleDateString("en-IN") },
  { header: "Invoice Number", value: (r) => r.number || "" },
  { header: "Party Name", value: (r) => r.customer?.name || "" },
  { header: "Amount", value: (r) => r.grandTotal ?? 0 },
  { header: "Amount Paid", value: (r) => r.amountPaid ?? 0 },
  { header: "Balance", value: (r) => Math.max((r.grandTotal || 0) - (r.amountPaid || 0), 0) },
  { header: "Status", value: (r) => r.status || "" },
];

// Backend allows cancelling only from these states (see orderController transitions).
const CANCELLABLE = ["new", "confirmed", "processing"];

function payInfo(o) {
  if (o.status === "cancelled") return { label: "Cancelled", tone: "cancelled" };
  const bal = Math.max((o.grandTotal || 0) - (o.amountPaid || 0), 0);
  if (bal <= 0) return { label: "Paid", tone: "paid" };
  if ((o.amountPaid || 0) > 0) return { label: "Partial", tone: "partial" };
  return { label: "Unpaid", tone: "unpaid" };
}

function fromDate(days) {
  if (!days) return undefined;
  // Round to start-of-day so the value is stable within a day (not per-millisecond).
  const d = new Date(Date.now() - days * 86400000);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function OrdersPage() {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();

  const [rangeKey, setRangeKey] = useState("365"); // "30" | "90" | "365" | "all" | "custom"
  const [customFrom, setCustomFrom] = useState(""); // yyyy-mm-dd
  const [customTo, setCustomTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState("");        // debounced search term sent to backend
  const [page, setPage] = useState(1);
  const limit = 20;

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => { setQ(searchInput.trim()); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Reset to page 1 when filters change.
  useEffect(() => { setPage(1); }, [rangeKey, customFrom, customTo, statusFilter, paymentFilter]);

  // Shared filter params for both list + stats. MEMOIZED so the `from` timestamp
  // is stable across renders — otherwise the query key changes every render and
  // React Query refetches forever ("Loading..." never ends).
  const filterParams = useMemo(() => {
    // Custom range uses the picked dates; presets compute `from` from today.
    let from;
    let to;
    if (rangeKey === "custom") {
      from = customFrom ? new Date(`${customFrom}T00:00:00`).toISOString() : undefined;
      to = customTo ? new Date(`${customTo}T00:00:00`).toISOString() : undefined;
    } else if (rangeKey !== "all") {
      from = fromDate(Number(rangeKey));
    }
    return {
      from,
      to,
      status: statusFilter || undefined,
      payment: paymentFilter || undefined,
      q: q || undefined,
    };
  }, [rangeKey, customFrom, customTo, statusFilter, paymentFilter, q]);

  // Any non-default filter active? (used to show the Clear button)
  const filtersActive = Boolean(
    statusFilter || paymentFilter || q || rangeKey !== "365" || customFrom || customTo
  );

  function clearFilters() {
    setStatusFilter("");
    setPaymentFilter("");
    setSearchInput("");
    setQ("");
    setRangeKey("365");
    setCustomFrom("");
    setCustomTo("");
    setPage(1);
  }

  // Cancel an invoice (releases any reserved stock on the backend).
  async function cancelOrder(o) {
    const ok = window.confirm(
      `Cancel invoice ${o.number}?\n\nThis marks it cancelled and releases any reserved stock. This cannot be undone.`
    );
    if (!ok) return;
    try {
      await orderStatus.mutateAsync({ id: o._id, action: "cancel" });
    } catch (err) {
      alert(err.response?.data?.message || "Could not cancel this invoice.");
    }
  }

  const listParams = useMemo(() => ({ ...filterParams, page, limit }), [filterParams, page]);

  const { data: listData, isLoading, isError } = useOrders(listParams);
  const { data: stats } = useOrderStats(filterParams);
  const orderStatus = useOrderStatus();

  const orders = listData?.items || [];
  const total = listData?.total || 0;
  const pages = listData?.pages || 1;

  const s = stats || { totalSales: 0, paid: 0, unpaid: 0, cancelled: 0 };

  return (
    <div>
      <PageHeader
        title="Sales Invoices"
        subtitle="All sales orders and their payment status"
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <ExportButton rows={orders} columns={EXPORT_COLUMNS} filename="sales-invoices.csv" />
            {hasPermission("orders.create") && (
              <Button onClick={() => navigate("/orders/create")}>+ Create Sales Invoice</Button>
            )}
          </div>
        }
      />

      {/* Stat cards (server-aggregated) */}
      <div className="sales-stats">
        <div className="sales-stat sales-stat--total">
          <div className="sales-stat__head"><FiFileText /> Total Sales</div>
          <div className="sales-stat__value">{inr(s.totalSales)}</div>
        </div>
        <div className="sales-stat sales-stat--paid">
          <div className="sales-stat__head"><FiCheckCircle /> Paid</div>
          <div className="sales-stat__value">{inr(s.paid)}</div>
        </div>
        <div className="sales-stat sales-stat--unpaid">
          <div className="sales-stat__head"><FiAlertCircle /> Unpaid</div>
          <div className="sales-stat__value">{inr(s.unpaid)}</div>
        </div>
        <div className="sales-stat sales-stat--cancelled">
          <div className="sales-stat__head"><FiXCircle /> Cancelled</div>
          <div className="sales-stat__value">{s.cancelled > 0 ? inr(s.cancelled) : "—"}</div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="sales-filterbar">
        <div className="sales-search">
          <FiSearch />
          <input
            placeholder="Search by invoice # or party name..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <select
          className="sales-range"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {STATUSES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
        </select>
        <select
          className="sales-range"
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
        >
          {PAYMENTS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
        <select
          className="sales-range"
          value={rangeKey}
          onChange={(e) => setRangeKey(e.target.value)}
        >
          {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>

        {/* Custom From / To date pickers (only for "Custom Range") */}
        {rangeKey === "custom" && (
          <div className="sales-daterange">
            <label>
              <span>From</span>
              <input
                type="date"
                value={customFrom}
                max={customTo || undefined}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
            </label>
            <label>
              <span>To</span>
              <input
                type="date"
                value={customTo}
                min={customFrom || undefined}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </label>
          </div>
        )}

        {filtersActive && (
          <button type="button" className="sales-clear" onClick={clearFilters} title="Clear all filters">
            <FiX /> Clear
          </button>
        )}
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p style={{ color: "var(--color-danger)" }}>Failed to load invoices. Is the API running?</p>
      ) : (
        <Card>
          <div className="data-table__wrap" style={{ border: "none" }}>
            <table className="data-table sales-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Invoice Number</th>
                  <th>Party Name</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr><td className="data-table__empty" colSpan={6}>No invoices found.</td></tr>
                ) : (
                  orders.map((o) => {
                    const pi = payInfo(o);
                    const bal = Math.max((o.grandTotal || 0) - (o.amountPaid || 0), 0);
                    return (
                      <tr key={o._id} className="sales-row" onClick={() => navigate(`/orders/${o._id}/invoice`)}>
                        <td style={{ whiteSpace: "nowrap", color: "var(--color-text-muted)" }}>
                          {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </td>
                        <td style={{ fontWeight: 600 }}>{o.number}</td>
                        <td style={{ textTransform: "uppercase", fontSize: "0.85rem" }}>{o.customer?.name || "—"}</td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{inr(o.grandTotal)}</div>
                          {o.status !== "cancelled" && bal > 0 && (
                            <div style={{ fontSize: "0.75rem", color: "#dc2626" }}>({inr(bal)} unpaid)</div>
                          )}
                        </td>
                        <td><span className={`sales-status sales-status--${pi.tone}`}>{pi.label}</span></td>
                        <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <button
                              type="button"
                              className="sales-rowbtn"
                              title="View invoice"
                              onClick={() => navigate(`/orders/${o._id}/invoice`)}
                            >
                              <FiEye /> View
                            </button>
                            <button
                              type="button"
                              className="sales-rowbtn"
                              title="Open and print"
                              onClick={() => navigate(`/orders/${o._id}/invoice`)}
                            >
                              <FiPrinter />
                            </button>
                            {hasPermission("orders.edit") && CANCELLABLE.includes(o.status) && (
                              <button
                                type="button"
                                className="sales-rowbtn sales-rowbtn--danger"
                                title="Cancel this invoice"
                                disabled={orderStatus.isPending}
                                onClick={() => cancelOrder(o)}
                              >
                                <FiSlash /> Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {total > 0 && (
            <div className="sales-pagination">
              <span className="sales-pagination__info">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
              </span>
              <div className="sales-pagination__controls">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  <FiChevronLeft /> Prev
                </button>
                <span className="sales-pagination__page">Page {page} of {pages}</span>
                <button
                  disabled={page >= pages}
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}>
                  Next <FiChevronRight />
                </button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export default OrdersPage;
