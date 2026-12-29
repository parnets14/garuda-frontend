// Create Payment Out — mirror of Payment In, but for suppliers + purchase invoices.
// Pick a supplier, see their outstanding balance, enter the amount paid, and settle
// it across their open purchase invoices (auto-allocated oldest-first, editable).
import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiSettings, FiSearch, FiUserPlus } from "react-icons/fi";
import { useCustomers } from "../../customers/hooks/useCustomers";
import { useSupplierOutstanding, useSettlePaymentOut } from "../hooks/usePaymentsOut";
import { useUI } from "../../../app/store/uiStore";
import { Spinner, SearchableSelect } from "../../../components";
import "../../orders/pages/SalesInvoiceCreate.css";

const inr = (n) => `₹${(Number(n) || 0).toLocaleString("en-IN")}`;
const MODES = [
  { label: "Cash", value: "cash" },
  { label: "Bank Transfer", value: "bank_transfer" },
  { label: "UPI / QR Code", value: "upi" },
  { label: "Cheque", value: "cheque" },
  { label: "Card", value: "card" },
  { label: "Net Banking", value: "netbanking" },
];
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB") : "—");

export default function PaymentOutCreatePage() {
  const navigate = useNavigate();
  const { openPartyModal } = useUI();

  const { data: customers = [], isLoading: cLoading } = useCustomers();
  const settle = useSettlePaymentOut();

  // Prefer suppliers; fall back to all parties if none are tagged as suppliers.
  const suppliers = useMemo(() => {
    const s = customers.filter((c) => c.partyType === "supplier");
    return s.length ? s : customers;
  }, [customers]);

  const [supplierId, setSupplierId] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [mode, setMode] = useState("bank_transfer");
  const [notes, setNotes] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [reference, setReference] = useState("");
  const [alloc, setAlloc] = useState({});
  const [error, setError] = useState("");

  const selectedSupplier = useMemo(
    () => suppliers.find((c) => c._id === supplierId) || null,
    [suppliers, supplierId]
  );

  const { data: outstanding, isLoading: oLoading } = useSupplierOutstanding(supplierId);
  const invoices = outstanding?.items || [];
  const totalOutstanding = outstanding?.totalOutstanding || 0;

  // Reset allocations when supplier changes.
  useEffect(() => {
    setAlloc({});
    setAmountPaid("");
  }, [supplierId]);

  // Distribute the top "Amount Paid" across the open invoices, oldest first. Runs
  // whenever the amount OR the loaded invoice list changes, so the two never desync
  // (e.g. if the amount was typed before the invoices finished loading).
  useEffect(() => {
    const typed = Number(amountPaid);
    if (!amountPaid || isNaN(typed) || typed <= 0) {
      // No amount → clear all rows.
      setAlloc({});
      return;
    }
    let remaining = typed;
    const next = {};
    for (const inv of invoices) {
      if (remaining <= 0) {
        next[inv._id] = { selected: false, amount: "" };
        continue;
      }
      const pay = Math.min(inv.balance, remaining);
      next[inv._id] = { selected: true, amount: String(Math.round(pay * 100) / 100) };
      remaining -= pay;
    }
    setAlloc(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amountPaid, invoices]);

  function onAmountPaidChange(val) {
    setAmountPaid(val);
    if (error) setError("");
  }

  // Manual per-row edit: this becomes the source of truth for that row. We also sync
  // the top "Amount Paid" to the new sum so nothing is out of step.
  function setInvoiceAmount(inv, value) {
    setAlloc((prev) => {
      const next = { ...prev, [inv._id]: { selected: Number(value) > 0, amount: value } };
      return next;
    });
  }

  const allocation = useMemo(() => {
    let total = 0;
    let count = 0;
    const list = [];
    for (const inv of invoices) {
      const a = alloc[inv._id];
      const amt = a && a.selected ? Number(a.amount) || 0 : 0;
      if (amt > 0) {
        total += amt;
        count += 1;
        list.push({ purchase: inv._id, amount: amt });
      }
    }
    return { total: Math.round(total * 100) / 100, count, list };
  }, [invoices, alloc]);

  async function handleSave() {
    setError("");
    if (!supplierId) return setError("Please select a supplier.");
    if (allocation.list.length === 0)
      return setError("Enter an amount paid (or tick invoices) to settle at least one invoice.");
    for (const inv of invoices) {
      const a = alloc[inv._id];
      const amt = a && a.selected ? Number(a.amount) || 0 : 0;
      if (amt > inv.balance) {
        return setError(`Amount for invoice ${inv.number} exceeds its balance of ${inr(inv.balance)}.`);
      }
    }
    try {
      await settle.mutateAsync({
        supplier: supplierId,
        mode,
        reference,
        date: paymentDate,
        allocations: allocation.list,
      });
      navigate("/payments-out");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record payment out.");
    }
  }

  if (cLoading) return <Spinner />;

  return (
    <div className="invoice-create-container">
      <div className="invoice-top-bar">
        <div className="invoice-top-left">
          <button type="button" className="invoice-btn-exit" onClick={() => navigate("/payments-out")}>
            <FiArrowLeft />
            <span>Exit</span>
          </button>
          <h1 className="invoice-title">Record Payment Out</h1>
        </div>
        <div className="invoice-top-right">
          <button type="button" className="invoice-btn-save-new" onClick={() => navigate("/payments-out")}>
            Cancel
          </button>
          <button type="button" className="invoice-btn-save-primary" onClick={handleSave} disabled={settle.isPending}>
            {settle.isPending ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <main className="invoice-sheet">
        {error && (
          <div style={{ background: "#fef2f2", color: "#b91c1c", padding: "10px 16px", borderRadius: 8, marginBottom: 12, fontWeight: 600 }}>
            {error}
          </div>
        )}

        {/* Supplier + payment meta */}
        <div className="invoice-meta-grid">
          <div className="invoice-bill-to-box">
            <div className="invoice-box-label">Party Name (Supplier)</div>
            {selectedSupplier ? (
              <div
                style={{
                  border: "1px solid #e5dcc4",
                  background: "#faf7ef",
                  borderRadius: 12,
                  padding: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#1c1b17" }}>
                  {selectedSupplier.name}
                </div>
                <div style={{ fontSize: "0.85rem", color: "#6b6352" }}>
                  {selectedSupplier.mobile || "—"}
                </div>
                <div style={{ fontWeight: 700, color: totalOutstanding > 0 ? "#dc2626" : "#16a34a" }}>
                  Current Balance: {inr(totalOutstanding)}
                </div>
                <button
                  type="button"
                  onClick={() => setSupplierId("")}
                  style={{
                    alignSelf: "flex-start",
                    marginTop: 2,
                    background: "none",
                    border: "none",
                    color: "#c68629",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  Change Supplier
                </button>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 10 }}>
                  <SearchableSelect
                    className="invoice-meta-select"
                    value={supplierId}
                    onChange={setSupplierId}
                    placeholder="Search a supplier..."
                    options={suppliers.map((c) => ({ value: c._id, label: c.name, sub: c.mobile }))}
                  />
                </div>
                <button type="button" className="invoice-party-dashed-btn" onClick={() => openPartyModal && openPartyModal()}>
                  <FiUserPlus />
                  <span>+ Add Party</span>
                </button>
              </>
            )}

            {/* Amount Paid sits under the party (left column), like the reference. */}
            <div className="invoice-meta-field" style={{ marginTop: 14 }}>
              <label className="invoice-meta-label">Amount Paid</label>
              <input
                type="number"
                min="0"
                className="invoice-meta-input"
                value={amountPaid}
                onChange={(e) => onAmountPaidChange(e.target.value)}
                placeholder="0"
                disabled={!supplierId}
              />
              <p style={{ margin: "6px 0 0", fontSize: "0.76rem", color: "#8a8372" }}>
                Auto-allocates to open invoices, oldest first. You can adjust each row below.
              </p>
            </div>
          </div>

          <div className="invoice-details-box">
            <div className="invoice-details-header">
              <FiSettings />
              <span style={{ fontWeight: 700 }}>Payment Details</span>
            </div>
            <div className="invoice-details-grid">
              <div className="invoice-meta-field">
                <label className="invoice-meta-label">Payment Date</label>
                <input type="date" className="invoice-meta-input" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
              </div>
              <div className="invoice-meta-field">
                <label className="invoice-meta-label">Payment Mode</label>
                <select className="invoice-meta-select" value={mode} onChange={(e) => setMode(e.target.value)}>
                  {MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </div>
              <div className="invoice-meta-field">
                <label className="invoice-meta-label">Payment Out Number</label>
                <input className="invoice-meta-input" value="Auto (assigned on save)" readOnly />
              </div>
              <div className="invoice-meta-field">
                <label className="invoice-meta-label">Reference</label>
                <input className="invoice-meta-input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Txn ID / cheque no" />
              </div>
              <div className="invoice-meta-field" style={{ gridColumn: "1 / -1" }}>
                <label className="invoice-meta-label">Notes</label>
                <textarea rows={2} className="invoice-meta-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Enter Notes" />
              </div>
            </div>
          </div>
        </div>

        {/* Settle invoices table */}
        <div className="invoice-table-wrap">
          <div style={{ padding: "12px 16px", fontWeight: 700, color: "#1c1b17", borderBottom: "1px solid #f0e8d5" }}>
            Settle invoices with this payment
            {allocation.count > 0 && (
              <span style={{ marginLeft: 10, fontSize: "0.82rem", color: "#8a6016", fontWeight: 600 }}>
                {allocation.count} invoice{allocation.count > 1 ? "s" : ""} selected
              </span>
            )}
          </div>

          {!supplierId ? (
            <div style={{ padding: 32, textAlign: "center", color: "#8a8372" }}>
              <FiSearch style={{ marginBottom: 6 }} />
              <div>Select a supplier to see their open purchase invoices.</div>
            </div>
          ) : oLoading ? (
            <div style={{ padding: 24 }}><Spinner /></div>
          ) : invoices.length === 0 ? (
            <div style={{ padding: 32, textAlign: "center", color: "#16a34a", fontWeight: 600 }}>
              No open invoices. This supplier has no outstanding balance.
            </div>
          ) : (
            <table className="invoice-table">
              <thead>
                <tr>
                  <th style={{ width: 44 }}></th>
                  <th>Date</th>
                  <th>Due Date</th>
                  <th>Invoice #</th>
                  <th style={{ textAlign: "right" }}>Invoice Amount</th>
                  <th style={{ textAlign: "right" }}>Balance</th>
                  <th style={{ width: 150, textAlign: "right" }}>Amount Paid</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => {
                  const a = alloc[inv._id] || { selected: false, amount: "" };
                  return (
                    <tr key={inv._id}>
                      <td style={{ textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={a.selected}
                          onChange={(e) => setInvoiceAmount(inv, e.target.checked ? String(inv.balance) : "")}
                        />
                      </td>
                      <td>{fmtDate(inv.createdAt)}</td>
                      <td>{fmtDate(inv.dueDate)}</td>
                      <td style={{ fontWeight: 600 }}>{inv.number}</td>
                      <td style={{ textAlign: "right" }}>{inr(inv.grandTotal)}</td>
                      <td style={{ textAlign: "right", color: "#dc2626" }}>{inr(inv.balance)}</td>
                      <td style={{ textAlign: "right" }}>
                        <input
                          type="number"
                          min="0"
                          max={inv.balance}
                          step="0.01"
                          className="invoice-item-input"
                          style={{ textAlign: "right" }}
                          value={a.amount}
                          onChange={(e) => setInvoiceAmount(inv, e.target.value)}
                          placeholder="0"
                        />
                      </td>
                    </tr>
                  );
                })}
                <tr className="invoice-table-subtotal-row">
                  <td></td>
                  <td colSpan={3}>Total</td>
                  <td style={{ textAlign: "right" }}>{inr(invoices.reduce((s, i) => s + i.grandTotal, 0))}</td>
                  <td style={{ textAlign: "right" }}>{inr(totalOutstanding)}</td>
                  <td style={{ textAlign: "right" }}>{inr(allocation.total)}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>

        {/* Footer summary */}
        {supplierId && invoices.length > 0 && (
          <div className="invoice-financials-card" style={{ maxWidth: 360, marginLeft: "auto", marginTop: 16 }}>
            <div className="invoice-calc-row">
              <span>Total Outstanding</span>
              <strong>{inr(totalOutstanding)}</strong>
            </div>
            <div className="invoice-calc-row invoice-calc-grand-total">
              <span>Paying Now</span>
              <span>{inr(allocation.total)}</span>
            </div>
            <div className="invoice-calc-row">
              <span>Remaining Balance</span>
              <strong style={{ color: "#dc2626" }}>{inr(Math.max(totalOutstanding - allocation.total, 0))}</strong>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
