import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";

const CafeContext = createContext(null);

export function CafeProvider({ children }) {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [c, i] = await Promise.all([
        api.getCategories(),
        api.getFoodItems(),
      ]);
      setCategories(c);
      setItems(i);

      if (user) {
        try {
          const o = await api.getOrders();
          setOrders(o);
        } catch (err) {
          if (err.status !== 401 && err.status !== 403) {
            setError("Backend-ku connect aagala: " + err.message);
          }
        }
      } else {
        setOrders([]);
      }
      setError("");
    } catch (e) {
      setError("Backend-ku connect aagala: " + e.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Orders-ah 5 seconds-ku oru thadava refresh pannum (logged-in users only)
  useEffect(() => {
    if (!user) return;
    const id = setInterval(() => {
      api.getOrders().then(setOrders).catch(() => {});
    }, 5000);
    return () => clearInterval(id);
  }, [user]);

  // Categories
  const addCategory = async (cat) => {
    const created = await api.createCategory(cat);
    setCategories((prev) => [...prev, created]);
  };

  const updateCategory = async (id, patch) => {
    const existing = categories.find((c) => c.id === id);
    const updated = await api.updateCategory(id, { ...existing, ...patch });
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };

  const deleteCategory = async (id) => {
    await api.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setItems((prev) => prev.filter((i) => i.categoryId !== id));
  };

  // Food items
  const addItem = async (item) => {
    const created = await api.createFoodItem(item);
    setItems((prev) => [...prev, created]);
  };

  const updateItem = async (id, patch) => {
    const existing = items.find((i) => i.id === id);
    const updated = await api.updateFoodItem(id, { ...existing, ...patch });
    setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
  };

  const toggleItem = (id) => {
    const existing = items.find((i) => i.id === id);
    return updateItem(id, { available: !existing.available });
  };

  const deleteItem = async (id) => {
    await api.deleteFoodItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Orders
  const addOrder = async (order) => {
    const created = await api.createOrder(order);
    setOrders((prev) => [created, ...prev]);
    return created;
  };

  const updateOrderStatus = async (id, status) => {
    const updated = await api.updateOrderStatus(id, status);
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
  };

  const openCategory = (id) => setActiveCategoryId(id);

  const value = useMemo(
    () => ({
      categories, items, orders, loading, error,
      activeCategoryId, setActiveCategoryId, openCategory,
      addCategory, updateCategory, deleteCategory,
      addItem, updateItem, toggleItem, deleteItem,
      addOrder, updateOrderStatus, refresh,
    }),
    [categories, items, orders, loading, error, activeCategoryId]
  );

  return <CafeContext.Provider value={value}>{children}</CafeContext.Provider>;
}

export function useCafe() {
  const ctx = useContext(CafeContext);
  if (!ctx) throw new Error("useCafe must be used inside <CafeProvider>");
  return ctx;
}