import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../sidebar/Sidebar";
import CreatePartyModal from "../modals/CreatePartyModal";
import CreateItemModal from "../modals/CreateItemModal";
import AdminNotificationToast from "../common/AdminNotificationToast";
import { useUI } from "../../app/store/uiStore";
import { useAdminNotifications } from "../../hooks/useAdminNotifications";
import "./AppLayout.css";

export function AppLayout() {
  const navigate = useNavigate();
  const { sidebarCollapsed, partyModalOpen, itemModalOpen } = useUI();
  const { alert, clearAlert } = useAdminNotifications();

  function handleToastClick() {
    clearAlert();
    if (alert?.type === "order") navigate("/orders");
    else navigate("/leads");
  }

  return (
    <div className={`app-layout ${sidebarCollapsed ? "collapsed" : ""}`}>
      <Sidebar />
      <div className="app-layout__main">
        <main className="app-layout__content">
          <Outlet />
        </main>
      </div>

      {/* Global Modals */}
      <CreatePartyModal isOpen={partyModalOpen} />
      <CreateItemModal isOpen={itemModalOpen} />

      {/* Admin notification toast — plays ringtone + browser notification on
          new orders or enquiries (polls every 30 s). */}
      <AdminNotificationToast
        alert={alert}
        onClose={handleToastClick}
      />
    </div>
  );
}
export default AppLayout;
