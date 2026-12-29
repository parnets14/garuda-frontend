// Debit Note overview — list of debit notes raised against suppliers.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, DataTable, Button, Spinner } from "../../../components";
import { useDebitNotes } from "../hooks/useDebitNotes";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

export default function DebitNotePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: rows = [], isLoading, isError } = useDebitNotes(q ? { q } : {});

  const columns = [
    { key: "createdAt", header: "Date", render: (r) => fmtDate(r.noteDate || r.createdAt) },
    { key: "number", header: "Debit Note Number", render: (r) => r.number || "—" },
    { key: "supplier", header: "Party Name", render: (r) => r.supplier?.name || "—" },
    { key: "purchase", header: "Purchase No", render: (r) => r.purchase?.number || "—" },
    { key: "grandTotal", header: "Amount", render: (r) => <strong>{inr(r.grandTotal)}</strong> },
    {
      key: "paymentStatus",
      header: "Status",
      render: (r) => {
        const paid = r.paymentStatus === "paid";
        return (
          <span className={`badge badge--${paid ? "active" : "inactive"}`} style={{ color: paid ? "#16a34a" : "#dc2626", background: paid ? "#f0fdf4" : "#fef2f2" }}>
            {paid ? "Paid" : r.paymentStatus === "partial" ? "Partial" : "Unpaid"}
          </span>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Debit Note"
        subtitle="Debit notes raised against suppliers"
        actions={<Button onClick={() => navigate("/debit-notes/create")}>Create Debit Note</Button>}
      />

      <div style={{ marginBottom: 16 }}>
        <input
          className="search-input"
          placeholder="Search by debit note number or supplier..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p style={{ color: "var(--color-danger)" }}>Failed to load debit notes. Is the API running?</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          emptyText="No debit notes yet. Click Create Debit Note to add one."
          onRowClick={(row) => navigate(`/debit-notes/${row._id}`)}
        />
      )}
    </div>
  );
}
