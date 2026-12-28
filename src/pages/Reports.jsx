import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../api";

const css = `
.rp-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,sans-serif}
.rp-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:28px}
.rp-title{margin:0;font-size:32px;font-weight:700;color:#354F33}
.rp-sub{margin:6px 0 0;font-size:15px;color:#7A7F72}
.rp-btn{display:inline-flex;align-items:center;gap:8px;background:#354F33;color:#fff;border:0;border-radius:12px;padding:12px 18px;font-size:14px;font-weight:600;cursor:pointer}
.rp-btn:hover{background:#2A3F29}
.rp-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-bottom:24px}
.rp-card{background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:20px}
.rp-label{font-size:14px;font-weight:600;color:#7A7F72}
.rp-value{margin:10px 0 0;font-size:28px;font-weight:700;color:#354F33}
.rp-row{display:grid;grid-template-columns:2fr 1fr;gap:20px}
.rp-panel{background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:24px}
.rp-panel-title{margin:0 0 16px;font-size:18px;font-weight:700;color:#354F33}
.rp-day{display:grid;grid-template-columns:70px 1fr 110px;gap:12px;align-items:center;margin-bottom:12px;font-size:14px}
.rp-bar-bg{background:#EFE8D8;border-radius:999px;height:12px;overflow:hidden}
.rp-bar{background:#C4A256;height:100%;border-radius:999px}
.rp-top{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F1EBDD;font-size:14px}
.rp-top:last-child{border-bottom:0}
.rp-muted{color:#7A7F72;font-size:14px}
.rp-error{color:#B3261E;font-size:14px;margin-bottom:16px}
@media (max-width:1100px){.rp-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:800px){.rp-page{padding:28px 20px}.rp-row{grid-template-columns:1fr}}
@media (max-width:480px){.rp-cards{grid-template-columns:1fr}}
`;

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      setData(await api.getReportSummary());
      setError("");
    } catch (e) {
      setError("Could not load reports: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const daily = data?.daily || [];
  const topItems = data?.topItems || [];
  const maxRevenue = Math.max(1, ...daily.map((d) => Number(d.revenue)));

  return (
    <div className="rp-page">
      <style>{css}</style>

      <header className="rp-header">
        <div>
          <h1 className="rp-title">Reports</h1>
          <p className="rp-sub">Sales and order summary (only served orders count toward revenue)</p>
        </div>
        <button className="rp-btn" onClick={load} disabled={loading}>
          <RefreshCw size={16} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      {error && <p className="rp-error">{error}</p>}

      <section className="rp-cards">
        <div className="rp-card">
          <div className="rp-label">Today's revenue</div>
          <p className="rp-value">{money(data?.todayRevenue)}</p>
        </div>
        <div className="rp-card">
          <div className="rp-label">Today's orders</div>
          <p className="rp-value">{data?.todayOrders ?? 0}</p>
        </div>
        <div className="rp-card">
          <div className="rp-label">Total revenue</div>
          <p className="rp-value">{money(data?.totalRevenue)}</p>
        </div>
        <div className="rp-card">
          <div className="rp-label">Total orders</div>
          <p className="rp-value">{data?.totalOrders ?? 0}</p>
        </div>
      </section>

      <section className="rp-row">
        <div className="rp-panel">
          <h2 className="rp-panel-title">Last 7 days</h2>
          {daily.length === 0 && <p className="rp-muted">No data yet.</p>}
          {daily.map((d) => (
            <div key={d.date} className="rp-day">
              <span>{d.date}</span>
              <div className="rp-bar-bg">
                <div
                  className="rp-bar"
                  style={{ width: `${(Number(d.revenue) / maxRevenue) * 100}%` }}
                />
              </div>
              <span style={{ textAlign: "right" }}>
                {money(d.revenue)} · {d.orders} orders
              </span>
            </div>
          ))}
        </div>

        <div className="rp-panel">
          <h2 className="rp-panel-title">Top items</h2>
          {topItems.length === 0 && <p className="rp-muted">No orders yet.</p>}
          {topItems.map((t) => (
            <div key={t.name} className="rp-top">
              <span>{t.name}</span>
              <strong>{t.qty}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}