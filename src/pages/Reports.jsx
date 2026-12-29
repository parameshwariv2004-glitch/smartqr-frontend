import { useEffect, useState } from "react";
import { RefreshCw, Download } from "lucide-react";
import { api } from "../api";

const css = `
.rp-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,sans-serif}
.rp-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.rp-title{margin:0;font-size:32px;font-weight:700;color:#354F33}
.rp-sub{margin:6px 0 0;font-size:15px;color:#7A7F72}
.rp-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rp-tabs{display:inline-flex;background:#fff;border:1px solid #E6DCC6;border-radius:12px;padding:4px;gap:4px}
.rp-tab{border:0;background:transparent;color:#354F33;font-size:14px;font-weight:600;padding:8px 14px;border-radius:9px;cursor:pointer}
.rp-tab.is-active{background:#354F33;color:#fff}
.rp-btn{display:inline-flex;align-items:center;gap:8px;background:#354F33;color:#fff;border:0;border-radius:12px;padding:10px 16px;font-size:14px;font-weight:600;cursor:pointer}
.rp-btn:hover{background:#2A3F29}
.rp-btn:disabled{opacity:.5;cursor:not-allowed}
.rp-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-bottom:24px}
.rp-card{background:#fff;border:1px solid #E6DCC6;border-left:5px solid var(--c,#C4A256);border-radius:14px;padding:18px 20px}
.rp-label{font-size:13px;font-weight:600;color:#7A7F72}
.rp-value{margin:8px 0 0;font-size:28px;font-weight:700;color:#354F33}
.rp-row{display:grid;grid-template-columns:2fr 1fr;gap:18px}
.rp-panel{background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:24px}
.rp-panel-title{margin:0 0 16px;font-size:18px;font-weight:700;color:#354F33}
.rp-day{display:grid;grid-template-columns:90px 1fr 150px;gap:12px;align-items:center;margin-bottom:12px;font-size:14px}
.rp-bar-bg{background:#EFE8D8;border-radius:999px;height:12px;overflow:hidden}
.rp-bar{background:#C4A256;height:100%;border-radius:999px;transition:width .3s ease}
.rp-right{text-align:right;color:#1F2A1D}
.rp-top{display:grid;grid-template-columns:1fr auto auto;gap:10px;padding:10px 0;border-bottom:1px solid #F1EBDD;font-size:14px;align-items:center}
.rp-top:last-child{border-bottom:0}
.rp-top .rp-amt{color:#7A7F72;font-size:13px}
.rp-muted{color:#7A7F72;font-size:14px}
.rp-error{color:#B3261E;font-size:14px;margin-bottom:16px}
@media (max-width:1100px){.rp-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:800px){.rp-page{padding:28px 20px}.rp-row{grid-template-columns:1fr}}
@media (max-width:480px){.rp-cards{grid-template-columns:1fr}.rp-day{grid-template-columns:70px 1fr}}
@media print{
  body *{visibility:hidden}
  .rp-page,.rp-page *{visibility:visible}
  .rp-page{position:absolute;left:0;top:0;width:100%;padding:24px;background:#fff;min-height:auto}
  .rp-actions,.rp-tabs{display:none !important}
  .rp-card,.rp-panel{break-inside:avoid;box-shadow:none}
  .rp-bar-bg{border:1px solid #ddd}
}
`;

const PERIODS = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "yearly", label: "Yearly" },
];

const PERIOD_TEXT = {
  daily: "Today",
  weekly: "Last 7 days",
  monthly: "This month",
  yearly: "This year",
};

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function Reports() {
  const [period, setPeriod] = useState("monthly");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (p = period) => {
    setLoading(true);
    try {
      setData(await api.getBillReport(p));
      setError("");
    } catch (e) {
      setError("Could not load reports: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Reload whenever the period changes
  useEffect(() => {
    load(period);
  }, [period]);

  // Sets the browser's default PDF file name to the selected period, then opens the print dialog
  const downloadPdf = () => {
    const oldTitle = document.title;
    document.title = `SmartQR Report - ${PERIOD_TEXT[period]} (${period})`;
    window.print();
    setTimeout(() => (document.title = oldTitle), 500);
  };

  const days = data?.days || [];
  const items = data?.items || [];
  const maxRevenue = Math.max(1, ...days.map((d) => Number(d.revenue)));

  return (
    <div className="rp-page">
      <style>{css}</style>

      <header className="rp-header">
        <div>
          <h1 className="rp-title">Reports</h1>
          <p className="rp-sub">Paid bills only. Monthly totals restart on the 1st of each month.</p>
        </div>
        <div className="rp-actions">
          <div className="rp-tabs">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                className={`rp-tab ${period === p.key ? "is-active" : ""}`}
                onClick={() => setPeriod(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button className="rp-btn" onClick={() => load()} disabled={loading}>
            <RefreshCw size={16} />
            {loading ? "Loading..." : "Refresh"}
          </button>
          <button className="rp-btn" onClick={downloadPdf} disabled={loading || !data}>
            <Download size={16} />
            Download PDF
          </button>
        </div>
      </header>

      {error && <p className="rp-error">{error}</p>}

      <section className="rp-cards">
        <div className="rp-card">
          <div className="rp-label">Revenue · {PERIOD_TEXT[period]}</div>
          <p className="rp-value">{money(data?.revenue)}</p>
        </div>
        <div className="rp-card" style={{ "--c": "#5C9B55" }}>
          <div className="rp-label">Bills · {PERIOD_TEXT[period]}</div>
          <p className="rp-value">{data?.billCount ?? 0}</p>
        </div>
        <div className="rp-card" style={{ "--c": "#4A82B8" }}>
          <div className="rp-label">Average bill</div>
          <p className="rp-value">
            {money(data?.billCount ? data.revenue / data.billCount : 0)}
          </p>
        </div>
        <div className="rp-card" style={{ "--c": "#D9A63A" }}>
          <div className="rp-label">Items sold</div>
          <p className="rp-value">
            {items.reduce((sum, i) => sum + Number(i.qty), 0)}
          </p>
        </div>
      </section>

      <section className="rp-row">
        <div className="rp-panel">
          <h2 className="rp-panel-title">Revenue by day</h2>
          {days.length === 0 && <p className="rp-muted">No paid bills in this period yet.</p>}
          {days.map((d) => (
            <div key={d.date} className="rp-day">
              <span>{d.date}</span>
              <div className="rp-bar-bg">
                <div
                  className="rp-bar"
                  style={{ width: `${(Number(d.revenue) / maxRevenue) * 100}%` }}
                />
              </div>
              <span className="rp-right">
                {money(d.revenue)} · {d.bills} bill(s)
              </span>
            </div>
          ))}
        </div>

        <div className="rp-panel">
          <h2 className="rp-panel-title">Item-wise sales</h2>
          {items.length === 0 && <p className="rp-muted">No sales yet.</p>}
          {items.map((i) => (
            <div key={i.name} className="rp-top">
              <span>{i.name}</span>
              <span className="rp-amt">{money(i.amount)}</span>
              <strong>{i.qty}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}