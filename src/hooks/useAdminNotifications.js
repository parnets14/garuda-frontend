// Real-time admin notification hook. Polls every 30 s for new orders + enquiries.
// On increase: plays ringtone, shows browser notification, returns alert for toast.
import { useEffect, useRef, useCallback, useState } from "react";
import { api } from "../services";

const POLL_INTERVAL = 30_000;

function playRingtone() {
  try {
    const a = new Audio("/ringtone.mp3");
    a.volume = 0.7;
    a.play().catch(() => {});
  } catch {}
}

function browserNotify(title, body) {
  if (typeof Notification === "undefined") return;
  if (Notification.permission === "granted") {
    try { new Notification(title, { body, icon: "/favicon.ico" }); } catch {}
  }
}

export function useAdminNotifications() {
  const lastOrders = useRef(null);
  const lastLeads  = useRef(null);
  const [alert, setAlert] = useState(null);

  const poll = useCallback(async () => {
    try {
      // Use lightweight endpoints: orders/stats for order count,
      // leads with page=1&limit=1 — we just need to know if the newest
      // lead's createdAt is newer than what we last saw.
      const [statsRes, leadsRes] = await Promise.all([
        api.get("/orders/stats"),
        api.get("/leads", { params: { limit: 1, page: 1 } }),
      ]);

      const orderCount = statsRes.data?.stats?.orders ?? 0;
      // For leads: use the first item's _id as a "latest seen" marker
      const leads = leadsRes.data?.items ?? [];
      const latestLeadId = leads[0]?._id ?? null;

      // First run — set baseline silently
      if (lastOrders.current === null) {
        lastOrders.current = orderCount;
        lastLeads.current  = latestLeadId;
        return;
      }

      let soundPlayed = false;

      // New order?
      if (orderCount > lastOrders.current) {
        const diff = orderCount - lastOrders.current;
        playRingtone();
        soundPlayed = true;
        browserNotify(
          `🛒 ${diff} New Order${diff > 1 ? "s" : ""}!`,
          "A customer just placed an order on ABC."
        );
        setAlert({ type: "order", count: diff });
        lastOrders.current = orderCount;
      }

      // New enquiry? (latest lead ID changed means a new lead came in)
      if (latestLeadId && latestLeadId !== lastLeads.current) {
        if (!soundPlayed) playRingtone();
        browserNotify(
          "📩 New Enquiry!",
          "A customer submitted an enquiry from the website."
        );
        setAlert((prev) =>
          prev?.type === "order" ? prev : { type: "enquiry", count: 1 }
        );
        lastLeads.current = latestLeadId;
      }
    } catch {
      // Network / auth error — try again next poll
    }
  }, []);

  useEffect(() => {
    // Request browser notification permission
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    // Delay first poll by 3 s so auth store is fully loaded
    const init = setTimeout(poll, 3000);
    const interval = setInterval(poll, POLL_INTERVAL);
    return () => { clearTimeout(init); clearInterval(interval); };
  }, [poll]);

  // Auto-dismiss toast after 8 s
  useEffect(() => {
    if (!alert) return;
    const t = setTimeout(() => setAlert(null), 8000);
    return () => clearTimeout(t);
  }, [alert]);

  return { alert, clearAlert: () => setAlert(null) };
}
