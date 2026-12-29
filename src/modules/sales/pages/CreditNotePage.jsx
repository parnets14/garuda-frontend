// Credit Note overview — list of credit notes issued to customers.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, DataTable, Button, Spinner } from "../../../components";
import { useCreditNotes } from "../hooks/useCreditNotes";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

export default function CreditNotePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: rows = [], isLoading, isError } = useCreditNotes(q ? { q } : {});

  const columns = [
    { key: "createdAt", header: "Date", render: (r) => fmtDate(r.noteDate || r.createdAt) },
    { key: "number", header: "Credit Note Number", render: (r) => r.number || "—" },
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
        title="Credit Note"
        subtitle="Credit notes issued to customers"
        actions={<Button onClick={() => navigate("/credit-notes/create")}>Create Credit Note</Button>}
      />

      <div style={{ marginBottom: 16 }}>
        <input
          className="search-input"
          placeholder="Search by credit note number or customer..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p style={{ color: "var(--color-danger)" }}>Failed to load credit notes. Is the API running?</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          emptyText="No credit notes yet. Click Create Credit Note to add one."
          onRowClick={(row) => navigate(`/credit-notes/${row._id}`)}
        />
      )}
    </div>
  );
}
