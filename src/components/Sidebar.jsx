import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Tags,
  UtensilsCrossed,
  QrCode,
  ShoppingBag,
  FileText,
  LogOut,
} from "lucide-react";
import { useAuth } from "../pages/AuthContext";

function Sidebar() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="sidebar">
      <h2 className="logo">SmartQR</h2>

      <p className="menu-title">MAIN MENU</p>

      {isAdmin && (
        <>
          <NavLink to="/" end className="menu-item">
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>

          <NavLink to="/category" className="menu-item">
            <Tags size={20} />
            Categories
          </NavLink>

          <NavLink to="/food-items" className="menu-item">
            <UtensilsCrossed size={20} />
            Food Items
          </NavLink>

          <NavLink to="/qr-menu" className="menu-item">
            <QrCode size={20} />
            QR Menu
          </NavLink>
        </>
      )}

      <NavLink to="/orders" className="menu-item">
        <ShoppingBag size={20} />
        Orders
      </NavLink>

      {isAdmin && (
        <NavLink to="/reports" className="menu-item">
          <FileText size={20} />
          Reports
        </NavLink>
      )}

      <div className="logout" role="button" onClick={logout}>
        <LogOut size={20} />
        Logout
      </div>
    </div>
  );
}

export default Sidebar;