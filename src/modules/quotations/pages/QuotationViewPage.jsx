// Full-page Quotation view. Reuses the shared sales TaxInvoice template (title
// "QUOTATION") so it looks exactly like a sales invoice, dynamic from company
// settings. Download / Print / Share + a summary side panel.
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiDownload, FiPrinter, FiShare2, FiMessageCircle, FiMail, FiLink, FiX } from "react-icons/fi";
import { Spinner, Button } from "../../../components";
import { useCompany } from "../../../app/store/companyStore";
import { useQuotation, useSendQuotation } from "../hooks/useQuotations";
import TaxInvoice from "../../orders/components/TaxInvoice";
import config from "../../../config";
import "../../orders/pages/InvoiceViewPage.css";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Full-width share button style. `outline` = white button with a coloured border.
function shareBtn(color, outline = false) {
  return {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "11px 14px",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: "0.9rem",
    cursor: "pointer",
    border: outline ? `1px solid ${color}` : "none",
    background: outline ? "#fff" : color,
    color: outline ? color : "#fff",
  };
}

export default function QuotationViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company, refresh } = useCompany();
  const { data: q, isLoading, isError } = useQuotation(id);
  const sendQuotation = useSendQuotation();

  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [emailStatus, setEmailStatus] = useState("");

  // Always pull the latest company settings (logo, GSTIN, bank, UPI) so the document
  // header/footer is fully populated even if the cached copy was stale.
  useEffect(() => {
    refresh();
  }, [refresh]);

  if (isLoading) return <Spinner />;
  if (isError || !q) {
    return (
      <div style={{ padding: 24 }}>
        <p style={{ color: "var(--color-danger)" }}>Quotation not found.</p>
        <Button variant="secondary" onClick={() => navigate("/quotations")}>Back to Quotations</Button>
      </div>
    );
  }

  // TaxInvoice expects an order-shaped object: number, createdAt, items, customer,
  // showroom, grandTotal, amountPaid. A quotation maps cleanly onto that.
  const doc = {
    number: q.number,
    createdAt: q.createdAt,
    grandTotal: q.grandTotal,
    amountPaid: 0,
    showroom: q.showroom || undefined,
    customer: q.customer || { name: "Customer" },
    items: q.items || [],
  };

  // Public shareable PDF link (opens the Puppeteer-generated document). Like
  // myBillBook, WhatsApp can't attach a file from the browser, so we send a clean
  // message with a link the customer taps to view/download the PDF.
  const pdfUrl = `${config.apiBaseUrl}/quotations/${q._id}/pdf`;

  function shareWhatsApp() {
    const phone = (q.customer?.mobile || "").replace(/[^0-9]/g, "");
    const full = phone.length === 10 ? `91${phone}` : phone;
    const business = company.businessName || "ABC";
    const msg =
      `Hi Sir/Ma'am,\n` +
      `Please find your quotation ${q.number} for ${inr(q.grandTotal)} (GST included).\n\n` +
      `You can view the quotation here: ${pdfUrl}\n\n` +
      `Thank you,\n${business}`;
    const text = encodeURIComponent(msg);
    // web.whatsapp.com/send with phone opens the chat directly (myBillBook style).
    const url = full
      ? `https://web.whatsapp.com/send?phone=${full}&text=${text}`
      : `https://web.whatsapp.com/send?text=${text}`;
    window.open(url, "_blank");
  }

  function openPdf() {
    window.open(pdfUrl, "_blank");
  }

  async function shareEmail() {
    setEmailStatus("Sending…");
    try {
      await sendQuotation.mutateAsync(q._id);
      setEmailStatus("Email sent to the customer.");
    } catch (err) {
      setEmailStatus(err.response?.data?.message || "Could not send email (customer needs an email on file).");
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(pdfUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="inv-view">
      <div className="inv-view__bar">
        <button className="inv-view__back" onClick={() => navigate("/quotations")}>
          <FiArrowLeft /> Quotation {q.number}
          <span className="inv-view__pill" style={{ background: "#fef9c3", color: "#854d0e", textTransform: "capitalize" }}>
            {q.status}
          </span>
        </button>
        <div className="inv-view__actions">
          <Button variant="secondary" onClick={openPdf}>
            <FiDownload /> Download PDF
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <FiPrinter /> Print
          </Button>
          <Button onClick={() => { setShareOpen(true); setEmailStatus(""); }}>
            <FiShare2 /> Share
          </Button>
        </div>
      </div>

      {/* Share panel */}
      {shareOpen && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setShareOpen(false)}
        >
          <div
            style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: 420, padding: 20, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>Share Quotation {q.number}</h3>
              <button onClick={() => setShareOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#666" }}>
                <FiX size={20} />
              </button>
            </div>

            <p style={{ margin: "0 0 12px", fontSize: "0.82rem", color: "#6b6352" }}>
              Shares the quotation as a PDF document (link opens the real PDF).
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button type="button" onClick={shareWhatsApp} style={shareBtn("#25D366")}>
                <FiMessageCircle /> Send on WhatsApp
              </button>
              <button type="button" onClick={shareEmail} disabled={sendQuotation.isPending} style={shareBtn("#2563eb")}>
                <FiMail /> {sendQuotation.isPending ? "Sending…" : "Send via Email"}
              </button>
              <button type="button" onClick={openPdf} style={shareBtn("#c68629")}>
                <FiDownload /> Open / Download PDF
              </button>
              <button type="button" onClick={copyLink} style={shareBtn("#475569", true)}>
                <FiLink /> {copied ? "PDF link copied!" : "Copy PDF link"}
              </button>
            </div>

            {emailStatus && (
              <div style={{ marginTop: 12, fontSize: "0.85rem", color: emailStatus.includes("sent") ? "#16a34a" : "#b91c1c", fontWeight: 600 }}>
                {emailStatus}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="inv-view__body">
        <div className="inv-view__sheet">
          <TaxInvoice o={doc} company={company} balance={q.grandTotal} docTitle="QUOTATION" />
        </div>

        <aside className="inv-view__side">
          <div className="inv-view__side-head">
            <h3>Quotation Summary</h3>
          </div>
          <div className="inv-view__side-row">
            <span>Customer</span>
            <strong>{q.customer?.name || "—"}</strong>
          </div>
          <div className="inv-view__side-row">
            <span>Status</span>
            <strong style={{ textTransform: "capitalize" }}>{q.status}</strong>
          </div>
          <div className="inv-view__side-row">
            <span>Subtotal</span>
            <strong>{inr(q.subtotal)}</strong>
          </div>
          {q.totalDiscount > 0 && (
            <div className="inv-view__side-row">
              <span>Discount</span>
              <strong style={{ color: "#16a34a" }}>- {inr(q.totalDiscount)}</strong>
            </div>
          )}
          <div className="inv-view__side-total">
            <span>Total Offer</span>
            <strong>{inr(q.grandTotal)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
