import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useCafe } from "./CafeContext";

const css = `
.lg-page{min-height:100vh;background:#F4EFE4;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;font-family:"DM Sans",system-ui,sans-serif;color:#1F2A1D}
.lg-card{background:#fff;border:1px solid #E6DCC6;border-radius:20px;padding:32px;width:100%;max-width:380px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box}
.lg-title{margin:0;font-size:26px;font-weight:700;color:#354F33}
.lg-sub{margin:0;font-size:14px;color:#7A7F72}
.lg-field{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600;color:#354F33}
.lg-input{border:1px solid #E6DCC6;border-radius:10px;padding:12px 14px;font-size:15px;font-family:inherit;box-sizing:border-box;width:100%}
.lg-input:focus{outline:2px solid #C4A256;outline-offset:0;border-color:transparent}
.lg-btn{background:#354F33;color:#fff;border:0;border-radius:12px;padding:13px;font-size:15px;font-weight:600;cursor:pointer}
.lg-btn:disabled{opacity:.6;cursor:default}
.lg-error{margin:0;font-size:14px;color:#B3261E}
`;

export default function Login() {
  const { user, login } = useAuth();
  const { refresh } = useCafe();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

// If already logged in, go straight to the home page
  if (user) {
    return <Navigate to={user.role === "ADMIN" ? "/" : "/orders"} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await login(username.trim(), password);
      await refresh();   // load the data as soon as login succeeds
      navigate(u.role === "ADMIN" ? "/" : "/orders", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lg-page">
      <style>{css}</style>

      <form className="lg-card" onSubmit={submit}>
        <h1 className="lg-title">SmartQR Login</h1>
        <p className="lg-sub">Type your admin or staff username and password</p>

        <label className="lg-field">
          Username
          <input
            className="lg-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </label>

        <label className="lg-field">
          Password
          <input
            className="lg-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        {error && <p className="lg-error">{error}</p>}

        <button className="lg-btn" type="submit" disabled={busy}>
          {busy ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}