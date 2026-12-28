import { useEffect, useState } from "react";
import { Plus, Trash2, X, ImagePlus, ArrowLeft, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCafe } from "./CafeContext";
import { fileToDataUrl } from "./fileToDataUrl";

const css = `
.fi-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,-apple-system,sans-serif}
.fi-back{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:#354F33;font-size:14px;font-weight:600;cursor:pointer;padding:0;margin-bottom:12px}
.fi-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.fi-title{margin:0;font-size:32px;font-weight:700;color:#354F33;letter-spacing:-0.01em}
.fi-sub{margin:6px 0 0;font-size:15px;color:#7A7F72}
.fi-filters{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:28px}
.fi-filter{border:1px solid #E6DCC6;background:#fff;color:#354F33;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:600;cursor:pointer}
.fi-filter.is-active{background:#354F33;color:#fff;border-color:#354F33}
.fi-btn{display:inline-flex;align-items:center;gap:8px;background:#354F33;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-size:15px;font-weight:600;cursor:pointer}
.fi-btn:hover{background:#2A3F29}
.fi-btn:focus-visible,.fi-ghost:focus-visible,.fi-icon:focus-visible,.fi-del:focus-visible,.fi-edit:focus-visible,.fi-toggle:focus-visible,.fi-filter:focus-visible,.fi-back:focus-visible,.fi-vbadge:focus-visible{outline:2px solid #C4A256;outline-offset:2px}
.fi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
.fi-empty{grid-column:1/-1;text-align:center;color:#7A7F72;background:#fff;border:1px dashed #D9CBA9;border-radius:16px;padding:48px 16px;margin:0}
.fi-card{position:relative;background:#fff;border:1px solid #E6DCC6;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.fi-card.is-off{opacity:.6}
.fi-img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#EFE8D8}
.fi-change{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:10px;background:#fff;color:#354F33;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.fi-change:hover{background:#F4EFE4}
.fi-change input{display:none}
.fi-body{padding:16px 18px 14px;display:flex;flex-direction:column;gap:6px;flex:1}
.fi-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.fi-name{margin:0;font-size:17px;font-weight:700;color:#354F33;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.fi-price-wrap{display:inline-flex;align-items:center;gap:2px;font-size:16px;font-weight:700;color:#8A6A24;flex-shrink:0}
.fi-price-input{width:80px;border:1px solid #E6DCC6;border-radius:8px;padding:6px 8px;font-size:15px;font-family:inherit;color:#8A6A24;font-weight:700}
.fi-price-input:focus{outline:2px solid #C4A256;outline-offset:0;border-color:transparent}
.fi-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.fi-chip{font-size:12px;font-weight:600;color:#354F33;background:#EFE8D8;border-radius:999px;padding:4px 10px}
.fi-vbadge{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;border-radius:999px;padding:4px 10px;border:1px solid;cursor:pointer;background:#fff}
.fi-vbadge.veg{color:#2E7D32;border-color:#2E7D32}
.fi-vbadge.nonveg{color:#B3261E;border-color:#B3261E}
.fi-vdot{width:10px;height:10px;border-radius:2px;border:2px solid currentColor;display:inline-block;position:relative;box-sizing:border-box}
.fi-vdot::after{content:"";position:absolute;inset:1px;border-radius:50%;background:currentColor}
.fi-desc{margin:0;font-size:14px;line-height:1.5;color:#6B705F;flex:1}
.fi-foot{display:flex;align-items:center;justify-content:space-between;margin-top:8px}
.fi-toggle{display:inline-flex;align-items:center;gap:8px;border:0;background:transparent;font-size:13px;font-weight:600;color:#354F33;cursor:pointer;padding:0}
.fi-switch{width:38px;height:22px;border-radius:999px;background:#D9CBA9;position:relative;transition:background .2s}
.fi-switch::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .2s}
.fi-toggle[aria-checked="true"] .fi-switch{background:#354F33}
.fi-toggle[aria-checked="true"] .fi-switch::after{transform:translateX(16px)}
.fi-actions-row{display:flex;gap:8px}
.fi-edit{width:36px;height:36px;border:0;border-radius:10px;background:#EFE8D8;color:#354F33;display:flex;align-items:center;justify-content:center;cursor:pointer}
.fi-edit:hover{background:#E6DCC6}
.fi-del{width:36px;height:36px;border:0;border-radius:10px;background:#FBE9E7;color:#B3261E;display:flex;align-items:center;justify-content:center;cursor:pointer}
.fi-del:hover{background:#F7D5D0}
.fi-overlay{position:fixed;inset:0;background:rgba(31,42,29,.45);display:flex;align-items:center;justify-content:center;padding:20px;z-index:50;overflow-y:auto}
.fi-modal{background:#fff;border-radius:20px;width:100%;max-width:520px;padding:28px;box-sizing:border-box;box-shadow:0 24px 60px rgba(0,0,0,.2);display:flex;flex-direction:column;gap:18px}
.fi-mhead{display:flex;align-items:center;justify-content:space-between}
.fi-mtitle{margin:0;font-size:22px;font-weight:700;color:#354F33}
.fi-icon{width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:#6B705F;display:flex;align-items:center;justify-content:center;cursor:pointer}
.fi-icon:hover{background:#F4EFE4}
.fi-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.fi-field{display:flex;flex-direction:column;gap:8px;min-width:0}
.fi-field label{font-size:14px;font-weight:600;color:#354F33}
.fi-input,.fi-select,.fi-textarea{border:1px solid #E6DCC6;border-radius:10px;padding:12px 14px;font-size:15px;font-family:inherit;color:#1F2A1D;background:#fff;box-sizing:border-box;width:100%}
.fi-textarea{resize:vertical;min-height:80px}
.fi-input:focus,.fi-select:focus,.fi-textarea:focus{outline:2px solid #C4A256;outline-offset:0;border-color:transparent}
.fi-radios{display:flex;gap:10px}
.fi-radio{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid #E6DCC6;border-radius:10px;padding:10px;font-size:14px;font-weight:600;color:#354F33;cursor:pointer;background:#fff}
.fi-radio.is-active{border-color:#354F33;background:#EFE8D8}
.fi-radio input{display:none}
.fi-drop{position:relative;border:1.5px dashed #C9BB9A;border-radius:12px;background:#FBF8F1;min-height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#7A7F72;font-size:14px;cursor:pointer;overflow:hidden}
.fi-drop input{position:absolute;inset:0;opacity:0;cursor:pointer}
.fi-preview{width:100%;height:140px;object-fit:cover;display:block}
.fi-check{display:flex;align-items:center;gap:8px;font-size:14px;color:#354F33;font-weight:600}
.fi-error{margin:0;font-size:14px;color:#B3261E}
.fi-actions{display:flex;justify-content:flex-end;gap:10px}
.fi-ghost{background:#fff;border:1px solid #E6DCC6;color:#354F33;border-radius:12px;padding:11px 18px;font-size:15px;font-weight:600;cursor:pointer}
.fi-ghost:hover{background:#F4EFE4}
@media (max-width:1100px){.fi-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:800px){.fi-page{padding:28px 20px}.fi-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
@media (max-width:480px){.fi-grid{grid-template-columns:1fr}.fi-row{grid-template-columns:1fr}}
`;

const emptyForm = {
  name: "",
  categoryId: "",
  price: "",
  description: "",
  image: "",
  available: true,
  isVeg: true,
};

function PriceEditor({ value, onSave }) {
  return (
    <label className="fi-price-wrap">
      ₹
      <input
        type="number"
        min="0"
        className="fi-price-input"
        value={value}
        onChange={(e) => onSave(Number(e.target.value) || 0)}
      />
    </label>
  );
}

function VegBadge({ isVeg, onClick }) {
  return (
    <button
      type="button"
      className={`fi-vbadge ${isVeg ? "veg" : "nonveg"}`}
      onClick={onClick}
      title="Click to switch Veg / Non-Veg"
    >
      <span className="fi-vdot" />
      {isVeg ? "Veg" : "Non-Veg"}
    </button>
  );
}

export default function FoodItems() {
  const navigate = useNavigate();
  const {
    categories,
    items,
    activeCategoryId,
    setActiveCategoryId,
    addItem,
    updateItem,
    toggleItem,
    deleteItem,
  } = useCafe();

  // editingId: null = add a new item, id = edit an existing item
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const isEditing = editingId !== null;

  const activeCategory = categories.find((c) => c.id === activeCategoryId);
  const visibleItems = activeCategoryId
    ? items.filter((i) => i.categoryId === activeCategoryId)
    : items;

  const getCategoryName = (id) => categories.find((c) => c.id === id)?.name ?? "";

  const closeModal = () => {
    setOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  // Close the modal when the Escape key is pressed
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && closeModal();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const openModal = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      categoryId: activeCategoryId ? String(activeCategoryId) : "",
    });
    setError("");
    setOpen(true);
  };

  const openEdit = (it) => {
    setEditingId(it.id);
    setForm({
      name: it.name,
      categoryId: it.categoryId ? String(it.categoryId) : "",
      price: String(it.price ?? ""),
      description: it.description || "",
      image: it.image || "",
      available: it.available,
      isVeg: it.isVeg !== false,
    });
    setError("");
    setOpen(true);
  };

  // Handle the picture for the new or edited item form
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setForm((f) => ({ ...f, image: dataUrl }));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Change only the picture for an existing item from its card
  const handleCardImage = async (id, e) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      updateItem(id, { image: dataUrl });
    } catch {
      alert("Could not read this image. Try another one.");
    }
    e.target.value = "";
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Food item name is required.");
    if (!form.categoryId) return setError("Please select a category.");
    if (!form.price || Number(form.price) <= 0) return setError("Enter a valid price.");
    if (!form.image) return setError("Please upload an image.");

    const data = {
      name: form.name.trim(),
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      description: form.description.trim(),
      image: form.image,
      available: form.available,
      isVeg: form.isVeg,
    };

    if (isEditing) updateItem(editingId, data);
    else addItem(data);

    closeModal();
  };

  const handleBack = () => {
    setActiveCategoryId(null);
    navigate("/category");
  };

  return (
    <div className="fi-page">
      <style>{css}</style>

      {activeCategory && (
        <button className="fi-back" onClick={handleBack}>
          <ArrowLeft size={16} />
          All categories
        </button>
      )}

      <header className="fi-header">
        <div>
          <h1 className="fi-title">{activeCategory ? activeCategory.name : "Food Items"}</h1>
          <p className="fi-sub">
            {activeCategory
              ? activeCategory.description || "Items in this category"
              : "Manage your café menu items"}
          </p>
        </div>
        <button className="fi-btn" onClick={openModal}>
          <Plus size={18} />
          Add Food Item
        </button>
      </header>

      {categories.length > 0 && (
        <div className="fi-filters">
          <button
            className={`fi-filter ${!activeCategoryId ? "is-active" : ""}`}
            onClick={() => setActiveCategoryId(null)}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`fi-filter ${activeCategoryId === c.id ? "is-active" : ""}`}
              onClick={() => setActiveCategoryId(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <section className="fi-grid">
        {visibleItems.length === 0 && (
          <p className="fi-empty">
            {activeCategory
              ? `No items in ${activeCategory.name} yet. Click “Add Food Item” to create one.`
              : "No food items yet. Click “Add Food Item” to create one."}
          </p>
        )}

        {visibleItems.map((it) => {
          // Older items may not have isVeg set, so default them to Veg
          const isVeg = it.isVeg !== false;
          return (
            <article key={it.id} className={`fi-card ${it.available ? "" : "is-off"}`}>
              {it.image ? (
                <img className="fi-img" src={it.image} alt={it.name} />
              ) : (
                <div className="fi-img" />
              )}

              <label className="fi-change" title="Change picture" onClick={(e) => e.stopPropagation()}>
                <ImagePlus size={16} />
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  onChange={(e) => handleCardImage(it.id, e)}
                />
              </label>

              <div className="fi-body">
                <div className="fi-top">
                  <h3 className="fi-name" title={it.name}>{it.name}</h3>
                  <PriceEditor
                    value={it.price}
                    onSave={(v) => updateItem(it.id, { price: v })}
                  />
                </div>

                <div className="fi-meta">
                  {getCategoryName(it.categoryId) && (
                    <span className="fi-chip">{getCategoryName(it.categoryId)}</span>
                  )}
                  <VegBadge
                    isVeg={isVeg}
                    onClick={() => updateItem(it.id, { isVeg: !isVeg })}
                  />
                </div>

                {it.description && <p className="fi-desc">{it.description}</p>}

                <div className="fi-foot">
                  <button
                    type="button"
                    className="fi-toggle"
                    role="switch"
                    aria-checked={it.available}
                    onClick={() => toggleItem(it.id)}
                  >
                    <span className="fi-switch" />
                    {it.available ? "Available" : "Unavailable"}
                  </button>
                  <div className="fi-actions-row">
                    <button
                      type="button"
                      className="fi-edit"
                      title="Edit item"
                      aria-label={`Edit ${it.name}`}
                      onClick={() => openEdit(it)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="fi-del"
                      title="Delete item"
                      onClick={() => deleteItem(it.id)}
                      aria-label={`Delete ${it.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {open && (
        <div className="fi-overlay" onClick={closeModal}>
          <form
            className="fi-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            noValidate
          >
            <div className="fi-mhead">
              <h2 className="fi-mtitle">{isEditing ? "Edit Food Item" : "New Food Item"}</h2>
              <button type="button" className="fi-icon" onClick={closeModal} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="fi-row">
              <div className="fi-field">
                <label htmlFor="fi-name">Item name</label>
                <input
                  id="fi-name"
                  className="fi-input"
                  placeholder="e.g. Mango Smoothie"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="fi-field">
                <label htmlFor="fi-price">Price (₹)</label>
                <input
                  id="fi-price"
                  className="fi-input"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
            </div>

            <div className="fi-field">
              <label htmlFor="fi-cat">Category</label>
              <select
                id="fi-cat"
                className="fi-select"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="fi-field">
              <label>Type</label>
              <div className="fi-radios">
                <label className={`fi-radio ${form.isVeg ? "is-active" : ""}`}>
                  <input
                    type="radio"
                    name="veg"
                    checked={form.isVeg}
                    onChange={() => setForm({ ...form, isVeg: true })}
                  />
                  Veg
                </label>
                <label className={`fi-radio ${!form.isVeg ? "is-active" : ""}`}>
                  <input
                    type="radio"
                    name="veg"
                    checked={!form.isVeg}
                    onChange={() => setForm({ ...form, isVeg: false })}
                  />
                  Non-Veg
                </label>
              </div>
            </div>

            <div className="fi-field">
              <label htmlFor="fi-desc">Description</label>
              <textarea
                id="fi-desc"
                className="fi-textarea"
                placeholder="Short description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="fi-field">
              <label>Item image</label>
              <div className="fi-drop">
                {form.image ? (
                  <img className="fi-preview" src={form.image} alt="Preview" />
                ) : (
                  <>
                    <ImagePlus size={28} />
                    <span>Click to upload an image</span>
                  </>
                )}
                <input type="file" accept=".jpg,.jpeg,.png" onChange={handleFile} />
              </div>
            </div>

            <label className="fi-check">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.checked })}
              />
              Available for order
            </label>

            {error && <p className="fi-error">{error}</p>}

            <div className="fi-actions">
              <button type="button" className="fi-ghost" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="fi-btn">
                {isEditing ? "Update Item" : "Save Item"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}