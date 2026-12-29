import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";

const css = `
.qr-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,-apple-system,sans-serif}
.qr-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:32px}
.qr-title{margin:0;font-size:32px;font-weight:700;color:#354F33}
.qr-sub{margin:6px 0 0;font-size:15px;color:#7A7F72}
.qr-btn{display:inline-flex;align-items:center;gap:8px;background:#354F33;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-size:15px;font-weight:600;cursor:pointer}
.qr-btn:hover{background:#2A3F29}
.qr-btn:focus-visible,.qr-dl:focus-visible{outline:2px solid #C4A256;outline-offset:2px}
.qr-group{margin-bottom:36px}
.qr-group-title{margin:0 0 14px;font-size:20px;font-weight:700;color:#354F33;border-bottom:1px solid #E6DCC6;padding-bottom:10px}
.qr-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
.qr-card{background:#fff;border:1px solid #E6DCC6;border-radius:16px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;min-width:0}
.qr-card h3{margin:0;font-size:16px;font-weight:700;color:#354F33}
.qr-card p{margin:0;font-size:12px;color:#7A7F72;word-break:break-all}
.qr-dl{display:inline-flex;align-items:center;gap:6px;background:#EFE8D8;color:#354F33;border:0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;margin-top:4px}
.qr-dl:hover{background:#E6DCC6}
.qr-main{grid-column:1/-1}
@media (max-width:1100px){.qr-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:800px){.qr-page{padding:28px 20px}.qr-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
@media (max-width:480px){.qr-grid{grid-template-columns:1fr}}
@media print{
  .qr-btn,.qr-header,.qr-dl{display:none}
  .qr-page{background:#fff;padding:0}
  .qr-group{break-inside:avoid-page}
  .qr-card{break-inside:avoid;border:1px solid #ccc}
}
`;

const TABLE_NUMBERS = ["1", "2", "3", "4", "5"];
const SEATS = ["A", "B", "C", "D"];

function QRCard({ label, url, extraClass = "" }) {
  const wrapRef = useRef(null);

  const download = () => {
    const canvas = wrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `${label.replace(/\s+/g, "-").toLowerCase()}-qr.png`;
    link.click();
  };

  return (
    <div className={`qr-card ${extraClass}`}>
      <div ref={wrapRef}>
        <QRCodeCanvas value={url} size={180} level="M" includeMargin />
      </div>
      <h3>{label}</h3>
      <p>{url}</p>
      <button className="qr-dl" onClick={download}>
        <Download size={14} />
        Download PNG
      </button>
    </div>
  );
}

export default function QRMenu() {
  const base = `${window.location.origin}/menu`;

  return (
    <div className="qr-page">
      <style>{css}</style>

      <header className="qr-header">
        <div>
          <h1 className="qr-title">QR Menu</h1>
          <p className="qr-sub">Download and print the QR code for each table and seat</p>
        </div>
        <button className="qr-btn" onClick={() => window.print()}>
          Print QR codes
        </button>
      </header>

      <section className="qr-group">
        <div className="qr-grid">
          <QRCard label="Main Menu" url={base} extraClass="qr-main" />
        </div>
      </section>

      {TABLE_NUMBERS.map((n) => (
        <section key={n} className="qr-group">
          <h2 className="qr-group-title">Table {n}</h2>
          <div className="qr-grid">
            {SEATS.map((s) => {
              const value = `${n}-${s}`;
              return (
                <QRCard
                  key={value}
                  label={`Table ${n} · ${s}`}
                  url={`${base}?table=${n}&seat=${s}`}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}