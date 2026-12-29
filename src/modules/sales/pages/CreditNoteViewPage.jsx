// Credit Note document view — reuses the shared sales TaxInvoice template with the
// title "CREDIT NOTE". Download / Print + a summary side panel.
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiDownload, FiPrinter } from "react-icons/fi";
import { Spinner, Button } from "../../../components";
import { useCompany } from "../../../app/store/companyStore";
import { useCreditNote } from "../hooks/useCreditNotes";
import TaxInvoice from "../../orders/components/TaxInvoice";
import "../../orders/pages/InvoiceViewPage.css";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CreditNoteViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company } = useCompany();
  const { data: cn, isLoading, isError } = useCreditNote(id);

  if (isLoading) return <Spinner />;
  if (isError || !cn) {
    return (
      <div style={{ padding: 24 }}>
        <p style={{ color: "var(--color-danger)" }}>Credit note not found.</p>
        <Button variant="secondary" onClick={() => navigate("/credit-notes")}>Back to Credit Notes</Button>
      </div>
    );
  }

  const doc = {
    number: cn.number,
    createdAt: cn.noteDate || cn.createdAt,
    grandTotal: cn.grandTotal,
    amountPaid: cn.amountRefunded || 0,
    showroom: cn.showroom || undefined,
    customer: cn.customer || { name: "Customer" },
    items: cn.items || [],
  };

  return (
    <div className="inv-view">
      <div className="inv-view__bar">
        <button className="inv-view__back" onClick={() => navigate("/credit-notes")}>
          <FiArrowLeft /> Credit Note {cn.number}
          <span
            className="inv-view__pill"
            style={{
              background: cn.refundStatus === "refunded" ? "#eff6ff" : "#fef2f2",
              color: cn.refundStatus === "refunded" ? "#2563eb" : "#b91c1c",
            }}
          >
            {cn.refundStatus === "refunded" ? "Refunded" : cn.refundStatus === "partial" ? "Partial" : "Unpaid"}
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
          <TaxInvoice o={doc} company={company} balance={cn.grandTotal} docTitle="CREDIT NOTE" />
        </div>

        <aside className="inv-view__side">
          <div className="inv-view__side-head">
            <h3>Credit Note Summary</h3>
          </div>
          <div className="inv-view__side-row">
            <span>Customer</span>
            <strong>{cn.customer?.name || "—"}</strong>
          </div>
          <div className="inv-view__side-row">
            <span>Against Invoice</span>
            <strong>{cn.order?.number || "—"}</strong>
          </div>
          <div className="inv-view__side-total">
            <span>Total Amount</span>
            <strong>{inr(cn.grandTotal)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
