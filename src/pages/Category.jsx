import { useEffect, useState } from "react";
import { Plus, Trash2, X, ImagePlus, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCafe } from "./CafeContext";
import { fileToDataUrl } from "./fileToDataUrl";

const css = `
.cm-page{min-height:100vh;background:#F4EFE4;padding:40px 48px;box-sizing:border-box;color:#1F2A1D;font-family:"DM Sans",system-ui,-apple-system,sans-serif}
.cm-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:32px}
.cm-title{margin:0;font-size:32px;font-weight:700;color:#354F33;letter-spacing:-0.01em}
.cm-sub{margin:6px 0 0;font-size:15px;color:#7A7F72}
.cm-btn{display:inline-flex;align-items:center;gap:8px;background:#354F33;color:#fff;border:0;border-radius:12px;padding:12px 20px;font-size:15px;font-weight:600;cursor:pointer}
.cm-btn:hover{background:#2A3F29}
.cm-btn:focus-visible,.cm-ghost:focus-visible,.cm-icon:focus-visible,.cm-del:focus-visible,.cm-act:focus-visible{outline:2px solid #C4A256;outline-offset:2px}
.cm-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
.cm-empty{grid-column:1/-1;text-align:center;color:#7A7F72;background:#fff;border:1px dashed #D9CBA9;border-radius:16px;padding:48px 16px;margin:0}
.cm-card{position:relative;background:#fff;border:1px solid #E6DCC6;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;min-width:0;cursor:pointer}
.cm-img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#EFE8D8}
.cm-change{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:10px;background:#fff;color:#354F33;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.cm-change:hover{background:#F4EFE4}
.cm-change input{display:none}
.cm-body{padding:16px 18px 14px;display:flex;flex-direction:column;gap:6px;flex:1}
.cm-name{margin:0;font-size:17px;font-weight:700;color:#354F33;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cm-desc{margin:0;font-size:14px;line-height:1.5;color:#6B705F;flex:1}
.cm-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}
.cm-act{width:36px;height:36px;border:0;border-radius:10px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.cm-edit{background:#EFE8D8;color:#354F33}
.cm-edit:hover{background:#E6DCC6}
.cm-del{background:#FBE9E7;color:#B3261E}
.cm-del:hover{background:#F7D5D0}
.cm-overlay{position:fixed;inset:0;background:rgba(31,42,29,.45);display:flex;align-items:center;justify-content:center;padding:20px;z-index:50}
.cm-modal{background:#fff;border-radius:20px;width:100%;max-width:480px;padding:28px;box-sizing:border-box;box-shadow:0 24px 60px rgba(0,0,0,.2);display:flex;flex-direction:column;gap:18px}
.cm-mhead{display:flex;align-items:center;justify-content:space-between}
.cm-mtitle{margin:0;font-size:22px;font-weight:700;color:#354F33}
.cm-icon{width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:#6B705F;display:flex;align-items:center;justify-content:center;cursor:pointer}
.cm-icon:hover{background:#F4EFE4}
.cm-field{display:flex;flex-direction:column;gap:8px}
.cm-field label{font-size:14px;font-weight:600;color:#354F33}
.cm-input,.cm-textarea{border:1px solid #E6DCC6;border-radius:10px;padding:12px 14px;font-size:15px;font-family:inherit;color:#1F2A1D;background:#fff;box-sizing:border-box;width:100%}
.cm-textarea{resize:vertical;min-height:84px}
.cm-input:focus,.cm-textarea:focus{outline:2px solid #C4A256;outline-offset:0;border-color:transparent}
.cm-drop{position:relative;border:1.5px dashed #C9BB9A;border-radius:12px;background:#FBF8F1;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#7A7F72;font-size:14px;cursor:pointer;overflow:hidden}
.cm-drop input{position:absolute;inset:0;opacity:0;cursor:pointer}
.cm-preview{width:100%;height:150px;object-fit:cover;display:block}
.cm-error{margin:0;font-size:14px;color:#B3261E}
.cm-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:4px}
.cm-ghost{background:#fff;border:1px solid #E6DCC6;color:#354F33;border-radius:12px;padding:11px 18px;font-size:15px;font-weight:600;cursor:pointer}
.cm-ghost:hover{background:#F4EFE4}
@media (max-width:1100px){.cm-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:800px){.cm-page{padding:28px 20px}.cm-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
@media (max-width:480px){.cm-grid{grid-template-columns:1fr}}
`;

const emptyForm = { name: "", description: "", image: "" };

export default function Category() {
  const navigate = useNavigate();
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    openCategory,
  } = useCafe();

 // editingId: null = add a new category, id = edit an existing category
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const isEditing = editingId !== null;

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

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name, description: c.description || "", image: c.image || "" });
    setError("");
    setOpen(true);
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setForm((f) => ({ ...f, image: dataUrl }));
      setError("");
    } catch {
      setError("Could not read this image. Try another one.");
    }
  };

  // Change only the picture directly from the card
  const handleCardImage = async (id, e) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      updateCategory(id, { image: dataUrl });
    } catch {
      alert("Could not read this image. Try another one.");
    }
    e.target.value = "";
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Category name is required.");
    if (!form.image) return setError("Please upload a category image.");

    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image,
    };

    if (isEditing) updateCategory(editingId, data);
    else addCategory(data);

    closeModal();
  };

  const handleCardClick = (id) => {
    openCategory(id);
    navigate("/food-items");
  };

  return (
    <div className="cm-page">
      <style>{css}</style>

      <header className="cm-header">
        <div>
          <h1 className="cm-title">Category Management</h1>
          <p className="cm-sub">Manage your café categories</p>
        </div>
        <button className="cm-btn" onClick={openAdd}>
          <Plus size={18} />
          Add Category
        </button>
      </header>

      <section className="cm-grid">
        {categories.length === 0 && (
          <p className="cm-empty">No categories yet. Click “Add Category” to create one.</p>
        )}

        {categories.map((c) => (
          <article key={c.id} className="cm-card" onClick={() => handleCardClick(c.id)}>
            {c.image ? (
              <img className="cm-img" src={c.image} alt={c.name} />
            ) : (
              <div className="cm-img" />
            )}

            <label className="cm-change" title="Change picture" onClick={(e) => e.stopPropagation()}>
              <ImagePlus size={16} />
              <input
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={(e) => handleCardImage(c.id, e)}
              />
            </label>

            <div className="cm-body">
              <h3 className="cm-name" title={c.name}>{c.name}</h3>
              {c.description && <p className="cm-desc">{c.description}</p>}

              <div className="cm-foot">
                <button
                  className="cm-act cm-edit"
                  title="Edit category"
                  aria-label={`Edit ${c.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    openEdit(c);
                  }}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="cm-act cm-del"
                  title="Delete category"
                  aria-label={`Delete ${c.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteCategory(c.id);
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {open && (
        <div className="cm-overlay" onClick={closeModal}>
          <form
            className="cm-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            noValidate
          >
            <div className="cm-mhead">
              <h2 className="cm-mtitle">{isEditing ? "Edit Category" : "New Category"}</h2>
              <button type="button" className="cm-icon" onClick={closeModal} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="cm-field">
              <label htmlFor="cat-name">Category name</label>
              <input
                id="cat-name"
                className="cm-input"
                placeholder="e.g. Juice"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="cm-field">
              <label htmlFor="cat-desc">Description</label>
              <textarea
                id="cat-desc"
                className="cm-textarea"
                placeholder="Short description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="cm-field">
              <label>Category image</label>
              <div className="cm-drop">
                {form.image ? (
                  <img className="cm-preview" src={form.image} alt="Preview" />
                ) : (
                  <>
                    <ImagePlus size={28} />
                    <span>Click to upload an image</span>
                  </>
                )}
                <input type="file" accept=".jpg,.jpeg,.png" onChange={handleFile} />
              </div>
            </div>

            {error && <p className="cm-error">{error}</p>}

            <div className="cm-actions">
              <button type="button" className="cm-ghost" onClick={closeModal}>
                Cancel
              </button>
              <button type="submit" className="cm-btn">
                {isEditing ? "Update Category" : "Save Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}