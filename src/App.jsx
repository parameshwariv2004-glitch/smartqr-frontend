import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Category from "./pages/Category";
import FoodItems from "./pages/FoodItems";
import QRMenu from "./pages/QRMenu";
import Orders from "./pages/Orders";
import Reports from "./pages/Reports";
import CustomerMenu from "./pages/CustomerMenu";
import Login from "./pages/Login";
import { CafeProvider } from "./pages/CafeContext";
import { AuthProvider, useAuth } from "./pages/AuthContext";

import "./App.css";

function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ padding: 40 }}>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === "ADMIN" ? "/" : "/orders"} replace />;
  }
  return children;
}

function AdminLayout() {
  return (
    <RequireRole>
      <div className="app">
        <Sidebar />
        <div className="main-content">
          <Navbar />
          <Routes>
            <Route path="/" element={<RequireRole roles={["ADMIN"]}><Dashboard /></RequireRole>} />
            <Route path="/category" element={<RequireRole roles={["ADMIN"]}><Category /></RequireRole>} />
            <Route path="/food-items" element={<RequireRole roles={["ADMIN"]}><FoodItems /></RequireRole>} />
            <Route path="/qr-menu" element={<RequireRole roles={["ADMIN"]}><QRMenu /></RequireRole>} />
            <Route path="/reports" element={<RequireRole roles={["ADMIN"]}><Reports /></RequireRole>} />
            <Route path="/orders" element={<RequireRole roles={["ADMIN", "EMPLOYEE"]}><Orders /></RequireRole>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </RequireRole>
  );
}

function App() {
  return (
    <CafeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/menu" element={<CustomerMenu />} />
            <Route path="/login" element={<Login />} />
            <Route path="/*" element={<AdminLayout />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </CafeProvider>
  );
}

export default App;