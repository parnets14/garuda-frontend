// Admin notification toast — appears when a new order or enquiry arrives.
// Plays ringtone.mp3 + browser notification handled by useAdminNotifications.
import { FiShoppingCart, FiMessageSquare, FiX } from "react-icons/fi";

export default function AdminNotificationToast({ alert, onClose }) {
  if (!alert) return null;

  const isOrder = alert.type === "order";

  return (
    <div
      style={{
        position: "fixed",
        bottom: 28,
        right: 24,
        zIndex: 99999,
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        background: isOrder ? "#fff6dc" : "#eff6ff",
        border: `1.5px solid ${isOrder ? "#c68629" : "#3b82f6"}`,
        borderRadius: 14,
        padding: "14px 18px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        minWidth: 280,
        maxWidth: 360,
        animation: "adminToastIn 0.3s ease",
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: isOrder ? "#c68629" : "#3b82f6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          color: "#fff",
          fontSize: "1.2rem",
        }}
      >
        {isOrder ? <FiShoppingCart /> : <FiMessageSquare />}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#1c1b17" }}>
          {isOrder
            ? `${alert.count} New Order${alert.count > 1 ? "s" : ""}!`
            : `${alert.count} New Enquir${alert.count > 1 ? "ies" : "y"}!`}
        </div>
        <div style={{ fontSize: "0.82rem", color: "#6b6352", marginTop: 3 }}>
          {isOrder
            ? "A customer just placed an order."
            : "A customer submitted an enquiry from the website."}
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: 8,
            background: isOrder ? "#c68629" : "#3b82f6",
            border: "none",
            borderRadius: 6,
            color: "#fff",
            padding: "4px 12px",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {isOrder ? "View Orders →" : "View Enquiries →"}
        </button>
      </div>

      <button
        type="button"
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#9a9080",
          fontSize: "1rem",
          padding: 0,
          flexShrink: 0,
        }}
      >
        <FiX />
      </button>

      <style>{`
        @keyframes adminToastIn {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
