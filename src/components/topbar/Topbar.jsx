// Top navigation bar: just shows the signed-in user. Search + sidebar toggle removed;
// logout now lives in the sidebar.
import { useAuth } from "../../app/store/authStore";
import "./Topbar.css";

export function Topbar() {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar__right">
        <span className="topbar__user">{user?.name || "User"}</span>
      </div>
    </header>
  );
}

export default Topbar;
