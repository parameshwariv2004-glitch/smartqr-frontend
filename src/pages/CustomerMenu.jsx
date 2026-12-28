import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCafe } from "./CafeContext";

const css = `
.cu{min-height:100vh;background:#F4EFE4;font-family:"DM Sans",system-ui,sans-serif;color:#1F2A1D;padding-bottom:120px;box-sizing:border-box}
.cu-top{background:#354F33;color:#fff;padding:20px 16px 16px}
.cu-top h1{margin:0;font-size:22px}
.cu-top p{margin:4px 0 0;font-size:13px;opacity:.85}
.cu-tabs{display:flex;gap:8px;overflow-x:auto;padding:14px 16px;scrollbar-width:none}
.cu-tab{flex:0 0 auto;border:1px solid #E6DCC6;background:#fff;color:#354F33;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:600;cursor:pointer}
.cu-tab.is-active{background:#354F33;color:#fff;border-color:#354F33}
.cu-list{display:flex;flex-direction:column;gap:12px;padding:0 16px}
.cu-item{background:#fff;border:1px solid #E6DCC6;border-radius:14px;padding:12px;display:flex;gap:12px;align-items:center}
.cu-img{width:64px;height:64px;border-radius:10px;object-fit:cover;background:#EFE8D8;flex:0 0 64px}
.cu-info{flex:1;min-width:0}
.cu-name{margin:0;font-size:16px;font-weight:700;color:#354F33}
.cu-price{margin:4px 0 0;font-size:14px;font-weight:700;color:#8A6A24}
.cu-qty{display:flex;align-items:center;gap:8px}
.cu-qty button{width:32px;height:32px;border:0;border-radius:8px;background:#354F33;color:#fff;font-size:18px;cursor:pointer}
.cu-qty button:disabled{background:#D9CBA9;cursor:default}
.cu-qty span{min-width:18px;text-align:center;font-weight:700}
.cu-empty{text-align:center;color:#7A7F72;padding:40px 16px}
.cu-bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #E6DCC6;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 -8px 24px rgba(0,0,0,.08)}
.cu-bar-info{font-size:14px;color:#354F33}
.cu-bar-info strong{font-size:17px}
.cu-place{background:#354F33;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-size:15px;font-weight:600;cursor:pointer}
.cu-place:disabled{opacity:.5;cursor:not-allowed}
.cu-done{margin:40px 16px;background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:28px;text-align:center}
.cu-done h2{margin:0 0 8px;color:#354F33;font-size:22px}
.cu-done p{margin:0 0 18px;color:#7A7F72}
`;

export default function CustomerMenu() {
  const [params] = useSearchParams();
  const table = params.get("table") || "Takeaway";
  const { categories, items, addOrder } = useCafe();

  const [selectedCat, setSelectedCat] = useState(null);
  const [cart, setCart] = useState({});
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

  const changeQty = (id, delta) =>
    setCart((prev) => {
      const next = { ...prev };
      const qty = (prev[id] || 0) + delta;
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });

  const placeOrder = async () => {
    if (!lines.length || sending) return;
    setSending(true);
    try {
      await addOrder({
        table,
        items: lines.map((l) => ({ itemId: l.id, qty: l.qty })),
      });
      setCart({});
      setPlaced(true);
    } catch (e) {
      alert("Could not place the order: " + e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="cu">
      <style>{css}</style>

      <header className="cu-top">
        <h1>Café Menu</h1>
        <p>Table: {table}</p>
      </header>

      {placed ? (
        <div className="cu-done">
          <h2>Order received!</h2>
          <p>Please wait a moment, your order will be ready soon</p>
          <button className="cu-place" onClick={() => setPlaced(false)}>
            Order more
          </button>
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
              <div key={it.id} className="cu-item">
                {it.image ? (
                  <img className="cu-img" src={it.image} alt={it.name} />
                ) : (
                  <div className="cu-img" />
                )}
                <div className="cu-info">
                  <h3 className="cu-name">{it.name}</h3>
                  <p className="cu-price">₹{Number(it.price)}</p>
                </div>
                <div className="cu-qty">
                  <button onClick={() => changeQty(it.id, -1)} disabled={!cart[it.id]}>
                    −
                  </button>
                  <span>{cart[it.id] || 0}</span>
                  <button onClick={() => changeQty(it.id, 1)}>+</button>
                </div>
              </div>
            ))}
          </section>
        </>
      )}

      {!placed && count > 0 && (
        <div className="cu-bar">
          <div className="cu-bar-info">
            {count} items · <strong>₹{total}</strong>
          </div>
          <button className="cu-place" onClick={placeOrder} disabled={sending}>
            {sending ? "Sending..." : "Place order"}
          </button>
        </div>
      )}
    </div>
  );
}