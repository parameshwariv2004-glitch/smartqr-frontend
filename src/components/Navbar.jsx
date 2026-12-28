
import { Bell, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <div className="navbar">
      <h3>Restaurant Admin</h3>

      <div className="profile">
        <Bell size={20} />
        <UserCircle size={28} />
        <span>Admin</span>
      </div>
    </div>
  );
}

export default Navbar;
