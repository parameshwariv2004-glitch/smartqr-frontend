import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCafe } from "./CafeContext";

const css = `
.cu{min-height:100vh;background:#F4EFE4;font-family:"DM Sans",system-ui,sans-serif;color:#1F2A1D;padding-bottom:120px;box-sizing:border-box}

.cu-top{background:linear-gradient(135deg,#2C4129 0%,#354F33 60%,#43603F 100%);color:#fff;padding:24px 20px 56px;border-radius:0 0 28px 28px;box-shadow:0 10px 30px rgba(53,79,51,.25)}
.cu-top-row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.cu-top h1{margin:0;font-size:24px;font-weight:700;letter-spacing:-.01em}
.cu-meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.cu-pill{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.14);color:#F3EEE2;font-size:13px;padding:5px 12px;border-radius:999px}
.cu-pill button{background:none;border:0;color:#E9D9A8;font-size:13px;font-weight:600;cursor:pointer;padding:0;text-decoration:underline}

.cu-tabs{display:flex;gap:10px;overflow-x:auto;padding:0 16px;margin-top:-28px;position:relative;scrollbar-width:none}
.cu-tabs::-webkit-scrollbar{display:none}
.cu-tab{flex:0 0 auto;border:0;background:#fff;color:#354F33;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 4px 12px rgba(53,79,51,.10);transition:transform .15s ease}
.cu-tab:hover{transform:translateY(-1px)}
.cu-tab.is-active{background:#C4A256;color:#1F2A1D;box-shadow:0 6px 16px rgba(196,162,86,.35)}

.cu-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:18px 16px 0}
@media (min-width:700px){.cu-list{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}}
@media (min-width:1000px){.cu-list{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}
.cu-empty{grid-column:1/-1;text-align:center;color:#7A7F72;background:#fff;border:1px dashed #D9CBA9;border-radius:16px;padding:40px 16px;margin:0}

.cu-item{background:#fff;border:1px solid #EFE6D2;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;min-width:0;box-shadow:0 2px 10px rgba(53,79,51,.05)}
.cu-img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#EFE8D8}
.cu-body{padding:10px 12px 12px;display:flex;flex-direction:column;gap:6px;flex:1}
.cu-name{margin:0;font-size:15px;font-weight:700;color:#2C4129;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cu-price{margin:0;font-size:14px;font-weight:700;color:#A8842E}
.cu-foot{margin-top:auto;padding-top:6px;display:flex;justify-content:flex-end}

.cu-add{background:#354F33;color:#fff;border:0;border-radius:10px;padding:8px 16px;font-size:14px;font-weight:700;cursor:pointer;transition:background .15s ease,transform .1s ease}
.cu-add:hover{background:#2A3F29}
.cu-add:active{transform:scale(.96)}

.cu-stepper{display:flex;align-items:center;gap:4px;background:#F4EFE4;border-radius:10px;padding:3px}
.cu-stepper button{width:30px;height:30px;border:0;border-radius:8px;background:#354F33;color:#fff;font-size:17px;font-weight:600;cursor:pointer;line-height:1;transition:transform .1s ease}
.cu-stepper button:active{transform:scale(.92)}
.cu-stepper span{min-width:24px;text-align:center;font-weight:700;color:#2C4129;font-size:14px}

.cu-bar{position:fixed;left:0;right:0;bottom:0;padding:12px 16px 16px;background:linear-gradient(to top,rgba(244,239,228,1) 60%,rgba(244,239,228,0));z-index:20}
.cu-view{width:100%;max-width:560px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;background:#354F33;color:#fff;border:0;border-radius:16px;padding:14px 20px;font-size:15px;font-weight:600;cursor:pointer;box-shadow:0 10px 24px rgba(53,79,51,.35);transition:transform .15s ease}
.cu-view:hover{transform:translateY(-2px)}
.cu-view span:last-child{background:#C4A256;color:#1F2A1D;padding:4px 12px;border-radius:999px;font-weight:700}

.cu-overlay{position:fixed;inset:0;background:rgba(31,42,29,.5);backdrop-filter:blur(2px);z-index:50;display:flex;align-items:flex-end;justify-content:center}
.cu-sheet{background:#fff;width:100%;max-width:560px;max-height:88vh;border-radius:26px 26px 0 0;padding:14px 20px 20px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box;box-shadow:0 -16px 40px rgba(0,0,0,.2)}
.cu-sheet::before{content:"";width:44px;height:5px;border-radius:999px;background:#D9CBA9;margin:0 auto -6px}
.cu-sheet-head{display:flex;justify-content:space-between;align-items:center}
.cu-sheet-head h2{margin:0;font-size:20px;color:#2C4129;font-weight:700}
.cu-close{background:#F4EFE4;border:0;border-radius:999px;font-size:13px;font-weight:600;color:#354F33;cursor:pointer;padding:7px 14px}
.cu-lines{display:flex;flex-direction:column;gap:10px;overflow-y:auto;min-height:0}
.cu-line{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#FBF8F1;border-radius:14px;padding:12px 14px}
.cu-line-info{min-width:0}
.cu-line-name{margin:0;font-size:15px;font-weight:700;color:#2C4129;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cu-line-price{margin:3px 0 0;font-size:13px;color:#A8842E;font-weight:600}
.cu-ordering{font-size:14px;color:#7A7F72;margin:0}
.cu-ordering strong{color:#2C4129}
.cu-total{display:flex;justify-content:space-between;align-items:center;font-size:15px;font-weight:600;color:#7A7F72}
.cu-total span:last-child{font-size:22px;font-weight:700;color:#2C4129}
.cu-sheet-actions{display:flex;gap:10px}
.cu-back{flex:1;background:#fff;color:#354F33;border:1.5px solid #D9CBA9;border-radius:14px;padding:14px;font-size:15px;font-weight:600;cursor:pointer}
.cu-back:hover{background:#FBF8F1}
.cu-place{flex:1.4;background:#354F33;color:#fff;border:0;border-radius:14px;padding:14px;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 8px 18px rgba(53,79,51,.3)}
.cu-place:hover{background:#2A3F29}
.cu-place:disabled{opacity:.5;cursor:not-allowed;box-shadow:none}

.cu-gate{position:fixed;inset:0;background:linear-gradient(135deg,#2C4129 0%,#354F33 60%,#43603F 100%);display:flex;align-items:center;justify-content:center;padding:20px;z-index:60;box-sizing:border-box}
.cu-gate-card{background:#fff;width:100%;max-width:380px;border-radius:24px;padding:32px 26px;display:flex;flex-direction:column;gap:12px;box-shadow:0 24px 60px rgba(0,0,0,.25);box-sizing:border-box}
.cu-gate-eyebrow{margin:0;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#A8842E}
.cu-gate-card h2{margin:0;font-size:24px;font-weight:700;color:#2C4129}
.cu-gate-sub{margin:0 0 6px;font-size:14px;color:#7A7F72;line-height:1.5}
.cu-gate-card input{width:100%;padding:14px 16px;border:1px solid #E6DCC6;border-radius:12px;font-size:16px;font-family:inherit;background:#FCFBF8;color:#1F2A1D;box-sizing:border-box}
.cu-gate-card input:focus{outline:2px solid #C4A256;outline-offset:0;border-color:transparent}
.cu-gate-card button{background:#354F33;color:#fff;border:0;border-radius:14px;padding:14px;font-size:15px;font-weight:700;cursor:pointer;margin-top:4px}
.cu-gate-card button:hover{background:#2A3F29}
.cu-gate-card button:disabled{opacity:.5;cursor:not-allowed}

.cu-done{margin:40px 16px;background:#fff;border:1px solid #EFE6D2;border-radius:22px;padding:36px 24px;text-align:center;box-shadow:0 10px 30px rgba(53,79,51,.08)}
.cu-done h2{margin:0 0 10px;color:#2C4129;font-size:24px}
.cu-done p{margin:0 0 22px;color:#7A7F72;font-size:15px}
.cu-done button{background:#354F33;color:#fff;border:0;border-radius:14px;padding:13px 24px;font-size:15px;font-weight:600;cursor:pointer}
`;

const DEVICE_KEY = "smartqr-device-id";
const NAME_KEY = "smartqr-customer-name";

// Same phone/browser always gets the same ID, so its orders stay in one group
function getDeviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    // crypto.randomUUID needs HTTPS, and phones opening the LAN IP would fail,
    // so build a simple random ID instead
    id = Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

// Shown first, before the menu, until the customer enters a name
function NameGate({ initialName, onSubmit }) {
  const [value, setValue] = useState(initialName);

  const submit = (e) => {
    e.preventDefault();
    const name = value.trim();
    if (name) onSubmit(name);
  };

  return (
    <div className="cu-gate">
      <style>{css}</style>
      <form className="cu-gate-card" onSubmit={submit}>
        <p className="cu-gate-eyebrow">Welcome</p>
        <h2>Enter your name</h2>
        <p className="cu-gate-sub">
          Our staff will use it to know whose order is whose.
        </p>
        <input
          autoFocus
          maxLength={30}
          placeholder="e.g. Ravi"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Your name"
        />
        <button type="submit" disabled={!value.trim()}>
          Continue
        </button>
      </form>
    </div>
  );
}

export default function CustomerMenu() {
  const [params] = useSearchParams();

  // QR link: /menu?table=1&seat=A  ->  table value "1-A"
  const tableNo = params.get("table");
  const seat = params.get("seat");
  const table = tableNo ? (seat ? `${tableNo}-${seat}` : tableNo) : "Takeaway";

  const { categories, items, addOrder } = useCafe();

  const [customerName, setCustomerName] = useState(
    () => localStorage.getItem(NAME_KEY) || ""
  );
  const [changingName, setChangingName] = useState(false);
  const [selectedCat, setSelectedCat] = useState(null);
  const [cart, setCart] = useState({}); // { itemId: qty }
  const [cartOpen, setCartOpen] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [sending, setSending] = useState(false);

  const activeCatId = selectedCat ?? categories[0]?.id;
  const visible = items.filter((i) => i.available && i.categoryId === activeCatId);

  const lines = useMemo(
    () =>
      items
        .filter((i) => cart[i.id])
        .map((i) => ({ id: i.id, name: i.name, price: Number(i.price), qty: cart[i.id] })),
    [cart, items]
  );
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);

  // Change quantity by delta; removes the item when it reaches 0
  const changeQty = (id, delta) =>
    setCart((prev) => {
      const next = { ...prev };
      const qty = (prev[id] || 0) + delta;
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });

  const saveName = (name) => {
    localStorage.setItem(NAME_KEY, name);
    setCustomerName(name);
    setChangingName(false);
  };

  const placeOrder = async () => {
    if (!lines.length || sending) return;
    setSending(true);
    try {
      await addOrder({
        table,
        customerKey: getDeviceId(),
        customerName,
        items: lines.map((l) => ({ itemId: l.id, qty: l.qty })),
      });
      setCart({});
      setCartOpen(false);
      setPlaced(true);
    } catch (e) {
      alert("Could not place the order: " + e.message);
    } finally {
      setSending(false);
    }
  };

  // No name yet (first visit, or the customer chose to change it)
  if (!customerName || changingName) {
    return (
      <NameGate
        initialName={customerName}
        onSubmit={saveName}
      />
    );
  }

  return (
    <div className="cu">
      <style>{css}</style>

      <header className="cu-top">
        <div className="cu-top-row">
          <h1>Café Menu</h1>
        </div>
        <div className="cu-meta">
          <span className="cu-pill">Table {table}</span>
          <span className="cu-pill">
            Hi, {customerName}
            <button onClick={() => setChangingName(true)}>Change</button>
          </span>
        </div>
      </header>

      {placed ? (
        <div className="cu-done">
          <h2>Order received!</h2>
          <p>Please wait a moment, your order will be ready soon.</p>
          <button onClick={() => setPlaced(false)}>Order more</button>
        </div>
      ) : (
        <>
          <nav className="cu-tabs">
            {categories.map((c) => (
              <button
                key={c.id}
                className={`cu-tab ${activeCatId === c.id ? "is-active" : ""}`}
                onClick={() => setSelectedCat(c.id)}
              >
                {c.name}
              </button>
            ))}
          </nav>

          <section className="cu-list">
            {visible.length === 0 && (
              <p className="cu-empty">No items in this category</p>
            )}

            {visible.map((it) => (
              <article key={it.id} className="cu-item">
                {it.image ? (
                  <img className="cu-img" src={it.image} alt={it.name} />
                ) : (
                  <div className="cu-img" />
                )}
                <div className="cu-body">
                  <h3 className="cu-name" title={it.name}>{it.name}</h3>
                  <p className="cu-price">₹{Number(it.price)}</p>
                  <div className="cu-foot">
                    {cart[it.id] ? (
                      <div className="cu-stepper">
                        <button onClick={() => changeQty(it.id, -1)} aria-label={`Remove one ${it.name}`}>
                          −
                        </button>
                        <span>{cart[it.id]}</span>
                        <button onClick={() => changeQty(it.id, 1)} aria-label={`Add one ${it.name}`}>
                          +
                        </button>
                      </div>
                    ) : (
                      <button className="cu-add" onClick={() => changeQty(it.id, 1)}>
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {!placed && count > 0 && !cartOpen && (
        <div className="cu-bar">
          <button className="cu-view" onClick={() => setCartOpen(true)}>
            <span>View cart ({count} items)</span>
            <span>₹{total}</span>
          </button>
        </div>
      )}

      {cartOpen && (
        <div className="cu-overlay" onClick={() => setCartOpen(false)}>
          <div className="cu-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="cu-sheet-head">
              <h2>Your cart</h2>
              <button className="cu-close" onClick={() => setCartOpen(false)}>
                Close
              </button>
            </div>

            <div className="cu-lines">
              {lines.map((l) => (
                <div key={l.id} className="cu-line">
                  <div className="cu-line-info">
                    <p className="cu-line-name" title={l.name}>{l.name}</p>
                    <p className="cu-line-price">₹{l.price} each · ₹{l.price * l.qty}</p>
                  </div>
                  <div className="cu-stepper">
                    <button onClick={() => changeQty(l.id, -1)} aria-label={`Remove one ${l.name}`}>
                      −
                    </button>
                    <span>{l.qty}</span>
                    <button onClick={() => changeQty(l.id, 1)} aria-label={`Add one ${l.name}`}>
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <p className="cu-ordering">
              Ordering as <strong>{customerName}</strong>
            </p>

            <div className="cu-total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <div className="cu-sheet-actions">
              <button className="cu-back" onClick={() => setCartOpen(false)}>
                Add more items
              </button>
              <button className="cu-place" onClick={placeOrder} disabled={sending || !lines.length}>
                {sending ? "Sending..." : "Place order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}