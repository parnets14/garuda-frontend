// Purchase Return overview — list of returns to suppliers + "Create Purchase Return".
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, DataTable, Button, Spinner } from "../../../components";
import { usePurchaseReturns } from "../hooks/usePurchaseReturns";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

export default function PurchaseReturnPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: rows = [], isLoading, isError } = usePurchaseReturns(q ? { q } : {});

  const columns = [
    { key: "createdAt", header: "Date", render: (r) => fmtDate(r.returnDate || r.createdAt) },
    { key: "number", header: "Purchase Return Number", render: (r) => r.number || "—" },
    { key: "supplier", header: "Party Name", render: (r) => r.supplier?.name || "—" },
    { key: "purchase", header: "Purchase No", render: (r) => r.purchase?.number || "—" },
    { key: "grandTotal", header: "Amount", render: (r) => <strong>{inr(r.grandTotal)}</strong> },
    {
      key: "status",
      header: "Status",
      render: () => <span className="badge badge--active" style={{ color: "#16a34a", background: "#f0fdf4" }}>Returned</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Purchase Return"
        subtitle="Goods returned to suppliers"
        actions={<Button onClick={() => navigate("/purchase-returns/create")}>Create Purchase Return</Button>}
      />

      <div style={{ marginBottom: 16 }}>
        <input
          className="search-input"
          placeholder="Search by return number or supplier..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p style={{ color: "var(--color-danger)" }}>Failed to load purchase returns. Is the API running?</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          emptyText="No transactions matching the current filter."
        />
      )}
    </div>
  );
}
