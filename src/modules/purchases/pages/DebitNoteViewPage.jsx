// Debit Note document view — reuses the purchase document template with the title
// "DEBIT NOTE". Download / Print + a summary side panel.
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiDownload, FiPrinter } from "react-icons/fi";
import { Spinner, Button } from "../../../components";
import { useCompany } from "../../../app/store/companyStore";
import { useDebitNote } from "../hooks/useDebitNotes";
import PurchaseInvoiceDocument from "../components/PurchaseInvoiceDocument";
import "../../orders/pages/InvoiceViewPage.css";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DebitNoteViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company } = useCompany();
  const { data: dn, isLoading, isError } = useDebitNote(id);

  if (isLoading) return <Spinner />;
  if (isError || !dn) {
    return (
      <div style={{ padding: 24 }}>
        <p style={{ color: "var(--color-danger)" }}>Debit note not found.</p>
        <Button variant="secondary" onClick={() => navigate("/debit-notes")}>Back to Debit Notes</Button>
      </div>
    );
  }

  const balance = Math.max((dn.grandTotal || 0) - (dn.amountPaid || 0), 0);
  const paid = balance <= 0 && dn.grandTotal > 0;

  return (
    <div className="inv-view">
      <div className="inv-view__bar">
        <button className="inv-view__back" onClick={() => navigate("/debit-notes")}>
          <FiArrowLeft /> Debit Note {dn.number}
          <span className={`inv-view__pill ${paid ? "is-paid" : "is-unpaid"}`}>
            {paid ? "Settled" : dn.paymentStatus === "partial" ? "Partial" : "Unpaid"}
          </span>
        </button>
        <div className="inv-view__actions">
          <Button variant="secondary" onClick={() => window.print()}>
            <FiDownload /> Download PDF
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <FiPrinter /> Print
          </Button>
        </div>
      </div>

      <div className="inv-view__body">
        <div className="inv-view__sheet">
          <PurchaseInvoiceDocument p={dn} company={company} title="DEBIT NOTE" numberLabel="Debit Note No." />
        </div>

        <aside className="inv-view__side">
          <div className="inv-view__side-head">
            <h3>Debit Note Summary</h3>
          </div>
          <div className="inv-view__side-row">
            <span>Supplier</span>
            <strong>{dn.supplier?.name || "—"}</strong>
          </div>
          <div className="inv-view__side-row">
            <span>Against Purchase</span>
            <strong>{dn.purchase?.number || "—"}</strong>
          </div>
          <div className="inv-view__side-total">
            <span>Total Amount</span>
            <strong>{inr(dn.grandTotal)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
