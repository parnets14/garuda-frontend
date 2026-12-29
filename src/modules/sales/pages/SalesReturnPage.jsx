// Sales Return overview — list of returns by customers + "Create Sales Return".
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, DataTable, Button, Spinner } from "../../../components";
import { useSalesReturns } from "../hooks/useSalesReturns";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

export default function SalesReturnPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: rows = [], isLoading, isError } = useSalesReturns(q ? { q } : {});

  const columns = [
    { key: "createdAt", header: "Date", render: (r) => fmtDate(r.returnDate || r.createdAt) },
    { key: "number", header: "Sales Return Number", render: (r) => r.number || "—" },
    { key: "customer", header: "Party Name", render: (r) => r.customer?.name || "—" },
    { key: "order", header: "Invoice No", render: (r) => r.order?.number || "—" },
    { key: "grandTotal", header: "Amount", render: (r) => <strong>{inr(r.grandTotal)}</strong> },
    {
      key: "refundStatus",
      header: "Status",
      render: (r) => {
        const refunded = r.refundStatus === "refunded";
        return (
          <span
            className={`badge badge--${refunded ? "active" : "inactive"}`}
            style={{ color: refunded ? "#2563eb" : "#dc2626", background: refunded ? "#eff6ff" : "#fef2f2" }}
          >
            {refunded ? "Refunded" : r.refundStatus === "partial" ? "Partial" : "Unpaid"}
          </span>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Sales Return"
        subtitle="Goods returned by customers"
        actions={<Button onClick={() => navigate("/sales-returns/create")}>Create Sales Return</Button>}
      />

      <div style={{ marginBottom: 16 }}>
        <input
          className="search-input"
          placeholder="Search by return number or customer..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p style={{ color: "var(--color-danger)" }}>Failed to load sales returns. Is the API running?</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          emptyText="No sales returns yet. Click Create Sales Return to add one."
          onRowClick={(row) => navigate(`/sales-returns/${row._id}`)}
        />
      )}
    </div>
  );
}
