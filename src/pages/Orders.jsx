import { useEffect, useMemo, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Receipt, Printer, X, SlidersHorizontal, ChevronDown, Pencil, Check } from "lucide-react";
import { useCafe } from "./CafeContext";
import { api } from "../api";

const css = `
.or-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,sans-serif}
.or-title{margin:0;font-size:32px;font-weight:700;color:#354F33}
.or-sub{margin:6px 0 24px;font-size:15px;color:#7A7F72}
.or-section{margin-bottom:32px}
.or-section-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;border-bottom:1px solid #E6DCC6;padding-bottom:10px}
.or-section-title{margin:0;font-size:20px;font-weight:700;color:#354F33}
.or-names{margin-left:10px;font-size:13px;font-weight:500;color:#7A7F72}
.or-head-right{display:flex;align-items:center;gap:12px}
.or-count{font-size:13px;font-weight:600;color:#7A7F72}
.or-bill-btn{display:inline-flex;align-items:center;gap:6px;background:#354F33;color:#fff;border:0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer}
.or-bill-btn:hover{background:#2A3F29}
.or-filter-wrap{position:relative;display:inline-block;margin-bottom:24px}
.or-filter-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid #E6DCC6;background:#fff;color:#354F33;border-radius:10px;padding:8px 14px;font-size:14px;font-weight:600;cursor:pointer}
.or-panel{position:absolute;top:calc(100% + 6px);right:0;z-index:30;width:220px;background:#fff;border:1px solid #E6DCC6;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 8px 24px rgba(31,42,29,.12)}
.or-panel label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:#7A7F72}
.or-panel select{border:1px solid #E6DCC6;border-radius:8px;padding:8px;font-size:14px;color:#354F33;background:#fff}
.or-reset{border:0;background:none;color:#B3261E;font-weight:600;cursor:pointer;padding:4px}
.or-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.or-card{background:#fff;border:1px solid #E6DCC6;border-top:5px solid var(--c);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:12px;box-shadow:0 2px 8px rgba(31,42,29,.05);transition:box-shadow .2s,transform .2s}
.or-card:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(31,42,29,.12)}
.or-card.is-cancelled{opacity:.7}
.or-card.or-new{border-color:#D9A63A;background:#FFFBF0}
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
.or-actions{display:flex;gap:8px;margin-top:auto}
.or-select{width:100%;border:1px solid #E6DCC6;border-radius:12px;padding:12px;font-size:15px;font-weight:600;cursor:pointer;background:var(--bg);border-color:var(--c);color:#1F2A1D}
.or-empty{text-align:center;color:#7A7F72;background:#fff;border:1px dashed #D9CBA9;border-radius:16px;padding:40px 16px;margin:0}
.or-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}
.or-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:28px}
.or-stat{text-align:left;background:#fff;border:1px solid #E6DCC6;border-left:5px solid var(--c);border-radius:14px;padding:14px 18px;cursor:pointer;font-family:inherit}
.or-stat.is-active{background:var(--bg);border-color:var(--c)}
.or-stat b{display:block;font-size:28px;color:#1F2A1D}
.or-stat span{font-size:13px;font-weight:600;color:#7A7F72}
.pending{--c:#D9A63A;--bg:#FCEFD2}
.preparing{--c:#4A82B8;--bg:#DCE9F5}
.ready{--c:#5C9B55;--bg:#DDEEDC}
.served{--c:#A3A3A3;--bg:#EDEDED}
.cancelled{--c:#B3261E;--bg:#FBE9E7}
.bl-overlay{position:fixed;inset:0;background:rgba(20,28,18,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:24px;z-index:60;overflow-y:auto}
.bl-modal{display:flex;flex-direction:column;gap:14px;width:100%;max-width:440px}
.bl-actions{display:flex;justify-content:space-between;gap:8px}
.bl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:#354F33;color:#fff;border:0;border-radius:12px;padding:11px 16px;font-size:14px;font-weight:600;cursor:pointer;transition:background .15s}
.bl-btn:hover{background:#2A3F29}
.bl-btn:disabled{opacity:.45;cursor:not-allowed}
.bl-ghost{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.95);color:#354F33;border:1px solid #E6DCC6;border-radius:12px;padding:10px 14px;font-size:14px;font-weight:600;cursor:pointer}
.bl-ghost:hover{background:#fff}
.bl-paper{background:#FFFDF8;border:1px solid #EFE6D2;border-radius:18px;padding:28px 26px;color:#1F2A1D;font-family:"DM Sans",system-ui,sans-serif;font-size:14px;box-shadow:0 20px 50px rgba(0,0,0,.18)}
.bl-modal > .bl-paper{margin:0}
.bl-paper h2{margin:0;text-align:center;font-size:22px;font-weight:700;color:#2C4129;letter-spacing:-.01em}
.bl-center{margin:4px 0 0;text-align:center;font-size:12px;color:#7A7F72}
.bl-line{margin:3px 0;font-size:13px;color:#4A5244}
.bl-dash{border-top:1px dashed #D9CBA9;margin:14px 0}
.bl-table{width:100%;border-collapse:collapse}
.bl-table th{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#7A7F72;padding:6px 4px;border-bottom:1px solid #E6DCC6;text-align:left}
.bl-table td{padding:9px 4px;border-bottom:1px solid #F1EBDD;font-size:14px}
.bl-table th:nth-child(n+2),.bl-table td:nth-child(n+2){text-align:right}
.bl-table input{border:1px solid #E6DCC6;border-radius:8px;padding:5px;font:inherit;width:56px;box-sizing:border-box;text-align:right}
.bl-remove{border:0;background:none;color:#B3261E;cursor:pointer;padding:0 6px 0 0;font-size:13px}
.bl-sum{display:flex;justify-content:space-between;font-size:13px;color:#4A5244;margin-top:6px}
.bl-total{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:18px;color:#2C4129;margin-top:12px;padding:12px 0 0;border-top:2px solid #2C4129}
.bl-foot{margin:18px 0 0;text-align:center;font-size:13px;color:#7A7F72}
.bl-add{display:flex;gap:6px;margin-top:12px}
.bl-add input{min-width:0;flex:1;border:1px solid #E6DCC6;border-radius:10px;padding:9px 10px;font:inherit;background:#fff}
.bl-add input[type=number]{flex:0 0 74px}
.bl-pay{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;border:1px solid #E6DCC6;border-radius:12px;padding:10px 14px;font-size:14px;font-weight:600;color:#354F33}
.bl-pay select{border:1px solid #E6DCC6;border-radius:8px;padding:6px 10px;font-size:14px;background:#fff}
.bl-qr{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:16px;font-size:12px;color:#7A7F72}
.bl-paid{justify-content:center;width:100%;padding:14px;font-size:15px;border-radius:14px}
@media (max-width:1100px){.or-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:800px){.or-page{padding:28px 20px}.or-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.or-grid{grid-template-columns:1fr}}
@media print{
  body *{visibility:hidden}
  .bl-paper,.bl-paper *{visibility:visible}
  .bl-paper{position:absolute;left:0;top:0;width:100%;border-radius:0;box-shadow:none;border:0}
  .no-print{display:none !important}
}
`;

const STATUSES = ["all", "pending", "preparing", "ready", "served", "cancelled"];
const TABLES = ["1", "2", "3", "4", "5"];
const SEATS = ["A", "B", "C", "D"];
// Table options for the filter: 1-A, 1-B ... 5-D
const TABLE_OPTIONS = TABLES.flatMap((t) => SEATS.map((s) => `${t}-${s}`));
const TIMES = ["All time", "Last 1 hour", "Morning", "Afternoon", "Evening", "Night"];
const label = (s) => s[0].toUpperCase() + s.slice(1);

// Bill details: edit these to change the bill header and footer
const CAFE = {
  name: "SmartQR Café",
  address: "",   // example: "12, Main Road, Tambaram"
  phone: "",     // example: "98765 43210"
  upi: "",       // example: "cafe@upi" (if set, a UPI QR code is printed on the bill)
};
const GST_PERCENT = 0; // demo project: no GST

// One group = one table seat (e.g. "1-A"). Everyone sitting at that seat shares one bill.
const groupKeyOf = (o) => String(o.table);

// Sort "1-A" before "1-B", "2-A" after "1-D"
const parseTable = (t) => {
  const [num, seat = ""] = String(t).split("-");
  return [Number(num) || 0, seat];
};
const byTable = (a, b) => {
  const [an, sa] = parseTable(a.table);
  const [bn, sb] = parseTable(b.table);
  return an - bn || sa.localeCompare(sb);
};

function matchTime(createdAt, filter, now) {
  const date = new Date(createdAt);
  const h = date.getHours();
  if (filter === "Last 1 hour") return now - date.getTime() <= 60 * 60 * 1000;
  if (filter === "Morning") return h >= 5 && h < 12;
  if (filter === "Afternoon") return h >= 12 && h < 16;
  if (filter === "Evening") return h >= 16 && h < 20;
  if (filter === "Night") return h >= 20 || h < 5;
  return true;
}

// Combine all non-cancelled orders of one seat, item-wise
function buildBill(orders, groupKey) {
  const list = orders.filter(
    (o) => groupKeyOf(o) === groupKey && o.status !== "cancelled"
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

// Apply staff edits on top of the ordered items, so new orders still get added
function applyEdits(lines, edits) {
  const map = {};
  lines.forEach((l) => {
    map[l.name] = { name: l.name, qty: l.qty, price: l.qty ? l.amount / l.qty : 0 };
  });
  Object.entries(edits).forEach(([name, e]) => {
    const base = map[name] || { name, qty: 0, price: 0 };
    map[name] = { name, qty: base.qty + (e.extraQty || 0), price: e.price ?? base.price };
  });
  const result = Object.values(map)
    .filter((l) => l.qty > 0)
    .map((l) => ({ ...l, amount: l.price * l.qty }));
  return { lines: result, subtotal: result.reduce((sum, l) => sum + l.amount, 0) };
}

function BillModal({
  table,
  names,
  bill,
  payMode,
  onPayModeChange,
  onSetQty,
  onSetPrice,
  onPaid,
  onClose,
}) {
  const [editing, setEditing] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", price: "" });
  const now = new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

  const gst = (bill.subtotal * GST_PERCENT) / 100;
  const grandTotal = bill.subtotal + gst;

  const addItem = (e) => {
    e.preventDefault();
    const itemName = newItem.name.trim();
    const price = Number(newItem.price);
    if (!itemName || !(price > 0)) return;
    const existing = bill.lines.find((l) => l.name === itemName);
    onSetQty(itemName, existing ? existing.qty : 0, (existing ? existing.qty : 0) + 1);
    onSetPrice(itemName, price);
    setNewItem({ name: "", price: "" });
  };

  return (
    <div className="bl-overlay" onClick={onClose}>
      <div className="bl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bl-actions no-print">
          <button className="bl-ghost" onClick={onClose}>
            <X size={16} />
            Close
          </button>
          <button className="bl-ghost" onClick={() => setEditing((v) => !v)}>
            {editing ? <Check size={16} /> : <Pencil size={16} />}
            {editing ? "Done" : "Edit"}
          </button>
          <button className="bl-btn" disabled={editing} onClick={() => window.print()}>
            <Printer size={16} />
            Print bill
          </button>
        </div>

        <div className="bl-paper">
          <h2>{CAFE.name}</h2>
          {CAFE.address && <p className="bl-center">{CAFE.address}</p>}
          {CAFE.phone && <p className="bl-center">Ph: {CAFE.phone}</p>}

          <div className="bl-dash" />
          <p className="bl-line">Table {table}</p>
          <p className="bl-line">{names}</p>
          <p className="bl-line">{now}</p>
          <div className="bl-dash" />

          <table className="bl-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {bill.lines.map((l) => (
                <tr key={l.name}>
                  <td>
                    {editing && (
                      <button
                        className="bl-remove"
                        aria-label={`Remove ${l.name}`}
                        onClick={() => onSetQty(l.name, l.qty, 0)}
                      >
                        ✕
                      </button>
                    )}
                    {l.name}
                  </td>
                  <td>
                    {editing ? (
                      <input
                        type="number"
                        min="1"
                        aria-label={`${l.name} quantity`}
                        value={l.qty}
                        onChange={(e) => {
                          const q = Math.floor(Number(e.target.value));
                          if (q >= 1) onSetQty(l.name, l.qty, q);
                        }}
                      />
                    ) : (
                      l.qty
                    )}
                  </td>
                  <td>
                    {editing ? (
                      <input
                        type="number"
                        min="0"
                        aria-label={`${l.name} price`}
                        value={l.price}
                        onChange={(e) => onSetPrice(l.name, Math.max(0, Number(e.target.value)))}
                      />
                    ) : (
                      `₹${l.price}`
                    )}
                  </td>
                  <td>₹{l.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {editing && (
            <form className="bl-add no-print" onSubmit={addItem}>
              <input
                placeholder="Item name"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
              <input
                type="number"
                min="1"
                placeholder="₹"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
              />
              <button className="bl-btn" type="submit">Add</button>
            </form>
          )}

          <div className="bl-dash" />
          <div className="bl-sum">
            <span>Subtotal</span>
            <span>₹{bill.subtotal}</span>
          </div>
          {GST_PERCENT > 0 && (
            <div className="bl-sum">
              <span>GST ({GST_PERCENT}%)</span>
              <span>₹{gst.toFixed(2)}</span>
            </div>
          )}
          <div className="bl-total">
            <span>Grand total</span>
            <span>₹{grandTotal.toFixed(2)}</span>
          </div>

          {CAFE.upi && (
            <div className="bl-qr">
              <QRCodeCanvas
                value={`upi://pay?pa=${CAFE.upi}&pn=${encodeURIComponent(CAFE.name)}&am=${grandTotal.toFixed(2)}&cu=INR`}
                size={120}
                level="M"
              />
              <span>Scan to pay ₹{grandTotal.toFixed(2)}</span>
            </div>
          )}

          <p className="bl-foot">Thank you, visit again!</p>
        </div>

        {!editing && (
          <div className="bl-pay no-print">
            <span>Payment mode</span>
            <select value={payMode} onChange={(e) => onPayModeChange(e.target.value)}>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
            </select>
          </div>
        )}

        <button className="bl-btn bl-paid no-print" disabled={editing} onClick={onPaid}>
          <Check size={16} />
          Payment done, clear Table {table}
        </button>
      </div>
    </div>
  );
}

function timeAgo(createdAt, now) {
  const min = Math.max(0, Math.floor((now - new Date(createdAt).getTime()) / 60000));
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  if (min < 1440) return `${Math.floor(min / 60)} hr ago`;
  return `${Math.floor(min / 1440)} day(s) ago`;
}

function OrderCard({ o, now, onStatusChange, onGenerateBill }) {
  const handleSelect = (value) => {
    if (value === "bill") {
      onGenerateBill();
      return;
    }
    onStatusChange(o, value);
  };

  return (
    <article className={`or-card ${o.status} ${o.status === "cancelled" ? "is-cancelled" : ""} ${o.status === "pending" ? "or-new" : ""}`}>
      <div className="or-head">
        <div>
          <div className="or-table">Table {o.table}</div>
          <div className="or-time">
            {new Date(o.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}{" · "}{timeAgo(o.createdAt, now)}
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
        <select
          className="or-select"
          aria-label={`Table ${o.table} order status`}
          value={o.status}
          onChange={(e) => handleSelect(e.target.value)}
        >
          {STATUSES.filter((s) => s !== "all").map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
          <option disabled>──────────</option>
          <option value="bill">🧾 Generate bill</option>
        </select>
      </div>
    </article>
  );
}

export default function Orders() {
  const { orders: allOrders, updateOrderStatus } = useCafe();

  // Orders already paid for are hidden and never billed again
  const [paidIds, setPaidIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("smartqr-paid")) || [];
    } catch {
      return [];
    }
  });
  const orders = allOrders.filter((o) => !paidIds.includes(o.id));

  const [billEdits, setBillEdits] = useState({});   // { seatKey: { itemName: edit } }
  const [billGroup, setBillGroup] = useState(null); // { key, table, names }
  const [billPayMode, setBillPayMode] = useState("Cash");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tableFilter, setTableFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("All time");
  const [now, setNow] = useState(Date.now());
  const [filterOpen, setFilterOpen] = useState(false);
  const activeCount = [tableFilter !== "all", statusFilter !== "all", timeFilter !== "All time"].filter(Boolean).length;

  // Refresh every 30s so "Last 1 hour" stays correct
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const filtered = orders.filter(
    (o) =>
      (statusFilter === "all" || o.status === statusFilter) &&
      (tableFilter === "all" || String(o.table) === tableFilter) &&
      matchTime(o.createdAt, timeFilter, now)
  );

  // Group filtered orders by table seat, sorted 1-A, 1-B, 2-A ...
  const groups = useMemo(() => {
    const map = {};
    filtered.forEach((o) => {
      const key = groupKeyOf(o);
      if (!map[key]) map[key] = { key, table: String(o.table), list: [] };
      map[key].list.push(o);
    });

    // Pending (new) orders first, newest on top
    const isNew = (o) => (o.status === "pending" ? 1 : 0);
    const compare = (a, b) =>
      isNew(b) - isNew(a) || new Date(b.createdAt) - new Date(a.createdAt);

    return Object.values(map)
      .map((g) => {
        g.list.sort(compare);
        // Names of everyone who ordered at this seat, e.g. "Ravi, Paramesh"
        const names = [...new Set(g.list.map((o) => o.customerName).filter(Boolean))];
        return { ...g, names: names.length ? names.join(", ") : "Guest" };
      })
      .sort(byTable);
  }, [filtered]);

  const editBill = (name, change) =>
    setBillEdits((prev) => {
      const key = billGroup.key;
      const group = prev[key] || {};
      return { ...prev, [key]: { ...group, [name]: change(group[name] || {}) } };
    });

  const setQty = (name, currentQty, qty) =>
    editBill(name, (e) => ({ ...e, extraQty: (e.extraQty || 0) + qty - currentQty }));

  const setPrice = (name, price) => editBill(name, (e) => ({ ...e, price }));

  // "Payment done": save the bill to the backend, then hide the seat's orders here
  const handlePaid = async () => {
    const list = orders.filter((o) => groupKeyOf(o) === billGroup.key);
    const waiting = list.some((o) => !["served", "cancelled"].includes(o.status));
    const warning = waiting ? "Some orders are not served yet. " : "";
    if (!window.confirm(`${warning}Payment received for Table ${billGroup.table}?`)) return;

    // Final bill lines (after staff edits), same numbers the bill popup shows
    const bill = applyEdits(buildBill(orders, billGroup.key).lines, billEdits[billGroup.key] || {});

    try {
      await api.createBill({
        table: billGroup.table,
        customerNames: billGroup.names,
        paymentMode: billPayMode || "Cash",
        lines: bill.lines.map((l) => ({
          name: l.name,
          qty: l.qty,
          rate: Number(l.price),
        })),
        orderIds: list.map((o) => o.id),
      });
    } catch (e) {
      alert("Bill save aagala: " + e.message);
      return;
    }

    const next = [...paidIds, ...list.map((o) => o.id)];
    setPaidIds(next);
    try {
      localStorage.setItem("smartqr-paid", JSON.stringify(next));
    } catch {
      // storage unavailable: paid list lasts until page refresh
    }
    setBillEdits((prev) => ({ ...prev, [billGroup.key]: {} }));
    setBillGroup(null);
  };

  const handleStatusChange = (order, status) => {
    if (window.confirm(`Move Table ${order.table} order to "${label(status)}"?`)) {
      updateOrderStatus(order.id, status);
    }
  };

  const openBill = (g) => setBillGroup({ key: g.key, table: g.table, names: g.names });

  return (
    <div className="or-page">
      <style>{css}</style>

      <div className="or-top">
        <div>
          <h1 className="or-title">Orders</h1>
          <p className="or-sub">Table-wise customer orders</p>
        </div>
        <div className="or-filter-wrap">
          <button
            className="or-filter-btn"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((v) => !v)}
          >
            <SlidersHorizontal size={15} />
            Filter{activeCount > 0 && ` (${activeCount})`}
            <ChevronDown size={15} />
          </button>

          {filterOpen && (
            <div className="or-panel">
              <label>
                Table
                <select value={tableFilter} onChange={(e) => setTableFilter(e.target.value)}>
                  <option value="all">All tables</option>
                  {TABLE_OPTIONS.map((t) => (
                    <option key={t} value={t}>Table {t}</option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{label(s)}</option>
                  ))}
                </select>
              </label>
              <label>
                Time
                <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)}>
                  {TIMES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <button
                className="or-reset"
                onClick={() => {
                  setTableFilter("all");
                  setStatusFilter("all");
                  setTimeFilter("All time");
                  setFilterOpen(false);
                }}
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="or-stats">
        {["pending", "preparing", "ready", "served"].map((st) => (
          <button
            key={st}
            className={`or-stat ${st} ${statusFilter === st ? "is-active" : ""}`}
            aria-pressed={statusFilter === st}
            onClick={() => setStatusFilter(statusFilter === st ? "all" : st)}
          >
            <b>
              {orders.filter(
                (o) =>
                  o.status === st &&
                  (tableFilter === "all" || String(o.table) === tableFilter) &&
                  matchTime(o.createdAt, timeFilter, now)
              ).length}
            </b>
            <span>{label(st)}</span>
          </button>
        ))}
      </div>

      {groups.length === 0 && (
        <p className="or-empty">No orders match this filter.</p>
      )}

      {groups.map((g) => (
        <section key={g.key} className="or-section">
          <div className="or-section-head">
            <h2 className="or-section-title">
              Table {g.table}
              <span className="or-names">{g.names}</span>
            </h2>
            <div className="or-head-right">
              <span className="or-count">{g.list.length} order(s)</span>
              <button className="or-bill-btn" onClick={() => openBill(g)}>
                <Receipt size={14} />
                Generate bill
              </button>
            </div>
          </div>
          <div className="or-grid">
            {g.list.map((o) => (
              <OrderCard
                key={o.id}
                o={o}
                now={now}
                onStatusChange={handleStatusChange}
                onGenerateBill={() => openBill(g)}
              />
            ))}
          </div>
        </section>
      ))}

      {billGroup !== null && (
        <BillModal
          table={billGroup.table}
          names={billGroup.names}
          bill={applyEdits(buildBill(orders, billGroup.key).lines, billEdits[billGroup.key] || {})}
          payMode={billPayMode}
          onPayModeChange={setBillPayMode}
          onSetQty={setQty}
          onSetPrice={setPrice}
          onPaid={handlePaid}
          onClose={() => setBillGroup(null)}
        />
      )}
    </div>
  );
}