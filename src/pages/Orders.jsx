import { useMemo, useState } from "react";
import { Receipt, Printer, X } from "lucide-react";
import { useCafe } from "./CafeContext";

const css = `
.or-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,sans-serif}
.or-title{margin:0;font-size:32px;font-weight:700;color:#354F33}
.or-sub{margin:6px 0 24px;font-size:15px;color:#7A7F72}
.or-section{margin-bottom:32px}
.or-section-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.or-section-title{margin:0;font-size:20px;font-weight:700;color:#354F33}
.or-head-right{display:flex;align-items:center;gap:12px}
.or-count{font-size:13px;font-weight:600;color:#7A7F72}
.or-bill-btn{display:inline-flex;align-items:center;gap:6px;background:#354F33;color:#fff;border:0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer}
.or-bill-btn:hover{background:#2A3F29}
.or-filters{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px}
.or-filter{border:1px solid #E6DCC6;background:#fff;color:#354F33;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:600;cursor:pointer}
.or-filter.is-active{background:#354F33;color:#fff;border-color:#354F33}
.or-filter:focus-visible,.or-btn:focus-visible,.or-cancel:focus-visible,.or-bill-btn:focus-visible{outline:2px solid #C4A256;outline-offset:2px}
.or-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.or-card{background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px}
.or-card.is-cancelled{opacity:.7}
.or-head{display:flex;justify-content:space-between;align-items:center}
.or-table{font-size:18px;font-weight:700;color:#354F33}
.or-time{font-size:13px;color:#7A7F72}
.or-badge{font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:capitalize}
.or-badge.pending{background:#FCEFD2;color:#8A6A24}
.or-badge.preparing{background:#DCE9F5;color:#2F5C86}
.or-badge.ready{background:#DDEEDC;color:#354F33}
.or-badge.served{background:#EDEDED;color:#666}
.or-badge.cancelled{background:#FBE9E7;color:#B3261E}
.or-lines{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;font-size:14px}
.or-lines li{display:flex;justify-content:space-between}
.or-total{display:flex;justify-content:space-between;font-weight:700;border-top:1px dashed #E6DCC6;padding-top:12px}
.or-actions{display:flex;gap:8px}
.or-btn{flex:1;background:#354F33;color:#fff;border:0;border-radius:12px;padding:12px;font-size:15px;font-weight:600;cursor:pointer}
.or-btn:hover{background:#2A3F29}
.or-btn:disabled{background:#D9CBA9;cursor:default}
.or-cancel{background:#FBE9E7;color:#B3261E;border:0;border-radius:12px;padding:12px 16px;font-size:14px;font-weight:600;cursor:pointer}
.or-cancel:hover{background:#F7D5D0}
.or-empty{text-align:center;color:#7A7F72;background:#fff;border:1px dashed #D9CBA9;border-radius:16px;padding:40px 16px;margin:0}
.bl-overlay{position:fixed;inset:0;background:rgba(31,42,29,.45);display:flex;align-items:center;justify-content:center;padding:20px;z-index:60;overflow-y:auto}
.bl-modal{display:flex;flex-direction:column;gap:14px;width:100%;max-width:380px}
.bl-actions{display:flex;justify-content:space-between;gap:10px}
.bl-btn{display:inline-flex;align-items:center;gap:6px;background:#354F33;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-size:14px;font-weight:600;cursor:pointer}
.bl-ghost{display:inline-flex;align-items:center;gap:6px;background:#fff;color:#354F33;border:1px solid #E6DCC6;border-radius:10px;padding:10px 16px;font-size:14px;font-weight:600;cursor:pointer}
.bl-paper{background:#fff;border-radius:12px;padding:24px;color:#1F2A1D;font-family:"Courier New",monospace;font-size:13px}
.bl-paper h2{margin:0;text-align:center;font-size:18px;color:#354F33}
.bl-meta{margin:6px 0 14px;text-align:center;color:#7A7F72}
.bl-table{width:100%;border-collapse:collapse}
.bl-table th,.bl-table td{padding:6px 4px;text-align:left;border-bottom:1px dashed #E6DCC6}
.bl-table th:last-child,.bl-table td:last-child,.bl-table th:nth-child(2),.bl-table td:nth-child(2){text-align:right}
.bl-total{display:flex;justify-content:space-between;font-weight:700;font-size:15px;margin-top:12px;padding-top:10px;border-top:1px solid #1F2A1D}
.bl-foot{margin:16px 0 0;text-align:center;color:#7A7F72}
@media (max-width:1100px){.or-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:800px){.or-page{padding:28px 20px}}
@media (max-width:560px){.or-grid{grid-template-columns:1fr}}
@media print{
  body *{visibility:hidden}
  .bl-paper,.bl-paper *{visibility:visible}
  .bl-paper{position:absolute;left:0;top:0;width:100%;border-radius:0;box-shadow:none}
  .no-print{display:none !important}
}
`;

const STATUSES = ["all", "pending", "preparing", "ready", "served", "cancelled"];
const NEXT = { pending: "preparing", preparing: "ready", ready: "served" };
const BUTTON_TEXT = {
  pending: "Start preparing",
  preparing: "Mark ready",
  ready: "Mark served",
};
const CANCELLABLE = ["pending", "preparing"];

// Combine all non-cancelled orders of one table, item-wise
function buildBill(orders, tableNo) {
  const list = orders.filter(
    (o) => String(o.table) === String(tableNo) && o.status !== "cancelled"
  );
  const map = {};
  list.forEach((o) =>
    o.items.forEach((l) => {
      if (!map[l.name]) map[l.name] = { name: l.name, qty: 0, amount: 0 };
      map[l.name].qty += l.qty;
      map[l.name].amount += Number(l.price) * l.qty;
    })
  );
  const lines = Object.values(map);
  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  return { lines, subtotal };
}

function BillModal({ table, bill, onClose }) {
  const now = new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className="bl-overlay" onClick={onClose}>
      <div className="bl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bl-actions no-print">
          <button className="bl-ghost" onClick={onClose}>
            <X size={16} />
            Close
          </button>
          <button className="bl-btn" onClick={() => window.print()}>
            <Printer size={16} />
            Print bill
          </button>
        </div>

        <div className="bl-paper">
          <h2>SmartQR Café</h2>
          <p className="bl-meta">Table {table} · {now}</p>

          <table className="bl-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {bill.lines.map((l) => (
                <tr key={l.name}>
                  <td>{l.name}</td>
                  <td>{l.qty}</td>
                  <td>₹{l.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="bl-total">
            <span>Total</span>
            <span>₹{bill.subtotal}</span>
          </div>
          <p className="bl-foot">Thank you, visit again!</p>
        </div>
      </div>
    </div>
  );
}

function OrderCard({ o, onNext, onCancel }) {
  return (
    <article className={`or-card ${o.status === "cancelled" ? "is-cancelled" : ""}`}>
      <div className="or-head">
        <div>
          <div className="or-table">Table {o.table}</div>
          <div className="or-time">
            {new Date(o.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>
        <span className={`or-badge ${o.status}`}>{o.status}</span>
      </div>

      <ul className="or-lines">
        {o.items.map((l) => (
          <li key={l.id}>
            <span>
              {l.name} × {l.qty}
            </span>
            <span>₹{l.price * l.qty}</span>
          </li>
        ))}
      </ul>

      <div className="or-total">
        <span>Total</span>
        <span>₹{o.total}</span>
      </div>

      <div className="or-actions">
        <button
          className="or-btn"
          disabled={!NEXT[o.status]}
          onClick={() => onNext(o.id, NEXT[o.status])}
        >
          {BUTTON_TEXT[o.status] || (o.status === "cancelled" ? "Cancelled" : "Completed")}
        </button>

        {CANCELLABLE.includes(o.status) && (
          <button className="or-cancel" onClick={() => onCancel(o.id)}>
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}

export default function Orders() {
  const { orders, updateOrderStatus } = useCafe();
  const [statusFilter, setStatusFilter] = useState("all");
  const [tableFilter, setTableFilter] = useState("all");
  const [billTable, setBillTable] = useState(null);

  // Table numbers present in the orders, sorted
  const tables = useMemo(() => {
    const set = new Set(orders.map((o) => String(o.table)));
    return [...set].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));
  }, [orders]);

  const filtered = orders.filter(
    (o) =>
      (statusFilter === "all" || o.status === statusFilter) &&
      (tableFilter === "all" || String(o.table) === tableFilter)
  );

  // Group the filtered orders by table, sorted
  const groups = useMemo(() => {
    const map = {};
    filtered.forEach((o) => {
      const key = String(o.table);
      if (!map[key]) map[key] = [];
      map[key].push(o);
    });
    return Object.entries(map).sort(
      ([a], [b]) => Number(a) - Number(b) || a.localeCompare(b)
    );
  }, [filtered]);

  const handleCancel = (id) => {
    if (window.confirm("Cancel this order?")) {
      updateOrderStatus(id, "cancelled");
    }
  };

  return (
    <div className="or-page">
      <style>{css}</style>

      <h1 className="or-title">Orders</h1>
      <p className="or-sub">Table-wise customer orders</p>

      <div className="or-filters">
        <button
          className={`or-filter ${tableFilter === "all" ? "is-active" : ""}`}
          onClick={() => setTableFilter("all")}
        >
          All tables
        </button>
        {tables.map((t) => (
          <button
            key={t}
            className={`or-filter ${tableFilter === t ? "is-active" : ""}`}
            onClick={() => setTableFilter(t)}
          >
            Table {t}
          </button>
        ))}
      </div>

      <div className="or-filters">
        {STATUSES.map((s) => (
          <button
            key={s}
            className={`or-filter ${statusFilter === s ? "is-active" : ""}`}
            onClick={() => setStatusFilter(s)}
          >
            {s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {groups.length === 0 && (
        <p className="or-empty">No orders match this filter.</p>
      )}

      {groups.map(([table, list]) => (
        <section key={table} className="or-section">
          <div className="or-section-head">
            <h2 className="or-section-title">Table {table}</h2>
            <div className="or-head-right">
              <span className="or-count">{list.length} order(s)</span>
              <button className="or-bill-btn" onClick={() => setBillTable(table)}>
                <Receipt size={14} />
                Generate bill
              </button>
            </div>
          </div>
          <div className="or-grid">
            {list.map((o) => (
              <OrderCard
                key={o.id}
                o={o}
                onNext={updateOrderStatus}
                onCancel={handleCancel}
              />
            ))}
          </div>
        </section>
      ))}

      {billTable !== null && (
        <BillModal
          table={billTable}
          bill={buildBill(orders, billTable)}
          onClose={() => setBillTable(null)}
        />
      )}
    </div>
  );
}