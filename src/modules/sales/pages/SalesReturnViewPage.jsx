// Sales Return document view — reuses the shared sales TaxInvoice template with the
// title "SALES RETURN". Download / Print + a summary side panel.
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiDownload, FiPrinter } from "react-icons/fi";
import { Spinner, Button } from "../../../components";
import { useCompany } from "../../../app/store/companyStore";
import { useSalesReturn } from "../hooks/useSalesReturns";
import TaxInvoice from "../../orders/components/TaxInvoice";
import "../../orders/pages/InvoiceViewPage.css";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function SalesReturnViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company } = useCompany();
  const { data: sr, isLoading, isError } = useSalesReturn(id);

  if (isLoading) return <Spinner />;
  if (isError || !sr) {
    return (
      <div style={{ padding: 24 }}>
        <p style={{ color: "var(--color-danger)" }}>Sales return not found.</p>
        <Button variant="secondary" onClick={() => navigate("/sales-returns")}>Back to Sales Returns</Button>
      </div>
    );
  }

  // Map the sales return onto the order-shaped object TaxInvoice expects.
  const doc = {
    number: sr.number,
    createdAt: sr.returnDate || sr.createdAt,
    grandTotal: sr.grandTotal,
    amountPaid: sr.amountRefunded || 0,
    showroom: sr.showroom || undefined,
    customer: sr.customer || { name: "Customer" },
    items: sr.items || [],
  };

  return (
    <div className="inv-view">
      <div className="inv-view__bar">
        <button className="inv-view__back" onClick={() => navigate("/sales-returns")}>
          <FiArrowLeft /> Sales Return {sr.number}
          <span
            className="inv-view__pill"
            style={{
              background: sr.refundStatus === "refunded" ? "#eff6ff" : "#fef2f2",
              color: sr.refundStatus === "refunded" ? "#2563eb" : "#b91c1c",
            }}
          >
            {sr.refundStatus === "refunded" ? "Refunded" : sr.refundStatus === "partial" ? "Partial" : "Unpaid"}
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
          <TaxInvoice o={doc} company={company} balance={sr.grandTotal} docTitle="SALES RETURN" />
        </div>

        <aside className="inv-view__side">
          <div className="inv-view__side-head">
            <h3>Sales Return Summary</h3>
          </div>
          <div className="inv-view__side-row">
            <span>Customer</span>
            <strong>{sr.customer?.name || "—"}</strong>
          </div>
          <div className="inv-view__side-row">
            <span>Against Invoice</span>
            <strong>{sr.order?.number || "—"}</strong>
          </div>
          <div className="inv-view__side-row">
            <span>Showroom</span>
            <strong>{sr.showroom?.name || "—"}</strong>
          </div>
          <div className="inv-view__side-total">
            <span>Return Total</span>
            <strong>{inr(sr.grandTotal)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
