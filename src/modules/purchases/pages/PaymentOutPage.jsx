// Payment Out overview — list of payments made to suppliers, with a "Create Payment
// Out" button that opens the settlement page.
import { useNavigate } from "react-router-dom";
import { PageHeader, DataTable, Button, Spinner } from "../../../components";
import { usePaymentsOut } from "../hooks/usePaymentsOut";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

const MODE_LABEL = {
  cash: "Cash",
  card: "Card",
  upi: "UPI",
  netbanking: "Net Banking",
  cheque: "Cheque",
  bank_transfer: "Bank Transfer",
  other: "Other",
};

export default function PaymentOutPage() {
  const navigate = useNavigate();
  const { data: rows = [], isLoading, isError } = usePaymentsOut();

  const columns = [
    { key: "createdAt", header: "Date", render: (r) => fmtDate(r.createdAt) },
    { key: "number", header: "Payment Number", render: (r) => r.number || "—" },
    { key: "supplier", header: "Party Name", render: (r) => r.supplier?.name || "—" },
    { key: "purchase", header: "Invoice", render: (r) => r.purchase?.number || "—" },
    { key: "amount", header: "Amount Paid", render: (r) => <strong>{inr(r.amount)}</strong> },
    { key: "mode", header: "Payment Mode", render: (r) => MODE_LABEL[r.mode] || r.mode },
  ];

  return (
    <div>
      <PageHeader
        title="Payment Out"
        subtitle="Payments made to suppliers"
        actions={<Button onClick={() => navigate("/payments-out/create")}>Create Payment Out</Button>}
      />

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p style={{ color: "var(--color-danger)" }}>Failed to load payments. Is the API running?</p>
      ) : (
        <DataTable columns={columns} rows={rows} emptyText="No payments out yet. Click Create Payment Out to record one." />
      )}
    </div>
  );
}
