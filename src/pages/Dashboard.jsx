import { useNavigate } from "react-router-dom";
import { ClipboardList, IndianRupee, Tags, UtensilsCrossed, Clock } from "lucide-react";
import { useCafe } from "./CafeContext";

const css = `
.db-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,-apple-system,sans-serif}
.db-title{margin:0;font-size:32px;font-weight:700;color:#354F33;letter-spacing:-0.01em}
.db-sub{margin:6px 0 28px;font-size:15px;color:#7A7F72}
.db-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-bottom:28px}
.db-stat{background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px}
.db-stat-top{display:flex;align-items:center;justify-content:space-between}
.db-stat-label{font-size:14px;font-weight:600;color:#7A7F72}
.db-stat-icon{width:40px;height:40px;border-radius:12px;background:#EFE8D8;color:#354F33;display:flex;align-items:center;justify-content:center}
.db-stat-value{margin:0;font-size:28px;font-weight:700;color:#354F33}
.db-panel{background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:24px}
.db-panel-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.db-panel-title{margin:0;font-size:18px;font-weight:700;color:#354F33}
.db-link{border:0;background:transparent;color:#8A6A24;font-size:14px;font-weight:600;cursor:pointer;padding:0}
.db-table{width:100%;border-collapse:collapse;font-size:14px}
.db-table th{text-align:left;font-size:13px;font-weight:600;color:#7A7F72;padding:10px 8px;border-bottom:1px solid #E6DCC6}
.db-table td{padding:12px 8px;border-bottom:1px solid #F1EBDD;color:#1F2A1D}
.db-badge{font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:capitalize}
.db-badge.pending{background:#FCEFD2;color:#8A6A24}
.db-badge.preparing{background:#DCE9F5;color:#2F5C86}
.db-badge.ready{background:#DDEEDC;color:#354F33}
.db-badge.served{background:#EDEDED;color:#666}
.db-empty{text-align:center;color:#7A7F72;padding:32px 8px;margin:0}
@media (max-width:1100px){.db-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:800px){.db-page{padding:28px 20px}}
@media (max-width:480px){.db-stats{grid-template-columns:1fr}}
`;

export default function Dashboard() {
  const navigate = useNavigate();
  const { orders, categories, items } = useCafe();

  // Count only served orders toward revenue
  const servedOrders = orders.filter((o) => o.status === "served");
  const totalRevenue = servedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const recent = orders.slice(0, 5);

  const stats = [
    { label: "Total orders", value: orders.length, icon: ClipboardList },
    { label: "Total revenue", value: `₹${totalRevenue}`, icon: IndianRupee },
    { label: "Total categories", value: categories.length, icon: Tags },
    { label: "Total food items", value: items.length, icon: UtensilsCrossed },
  ];

  return (
    <div className="db-page">
      <style>{css}</style>

      <h1 className="db-title">Dashboard</h1>
      <p className="db-sub">Overall status of the restaurant</p>

      <section className="db-stats">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="db-stat">
              <div className="db-stat-top">
                <span className="db-stat-label">{s.label}</span>
                <span className="db-stat-icon">
                  <Icon size={20} />
                </span>
              </div>
              <p className="db-stat-value">{s.value}</p>
            </div>
          );
        })}
      </section>

      <section className="db-panel">
        <div className="db-panel-head">
          <h2 className="db-panel-title">Recent orders</h2>
          <button className="db-link" onClick={() => navigate("/orders")}>
            View all
          </button>
        </div>

        {recent.length === 0 ? (
          <p className="db-empty">No orders yet. Customers can place orders from the customer menu, and they will show up here.</p>
        ) : (
          <table className="db-table">
            <thead>
              <tr>
                <th>Table</th>
                <th>Items</th>
                <th>Total</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td>{o.table}</td>
                  <td>{o.items.map((l) => `${l.name} × ${l.qty}`).join(", ")}</td>
                  <td>₹{o.total}</td>
                  <td>
                    {new Date(o.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td>
                    <span className={`db-badge ${o.status}`}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}