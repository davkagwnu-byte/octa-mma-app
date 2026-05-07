"use client";
import { useState, useTransition } from "react";
import { recordSale } from "./actions";

type Product = { id: string; name: string; price: number; stock: number };

export default function ShopSaleForm({ products }: { products: Product[] }) {
  const [items, setItems] = useState<{ productId: string; name: string; price: number; qty: number }[]>([]);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState("");

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  function addItem(p: Product) {
    setItems((prev) => {
      const ex = prev.find((i) => i.productId === p.id);
      if (ex) return prev.map((i) => i.productId === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { productId: p.id, name: p.name, price: p.price, qty: 1 }];
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (items.length === 0) return;
    const data = new FormData(e.currentTarget);
    data.set("items", JSON.stringify(items));
    data.set("total", total.toString());
    startTransition(async () => {
      const res = await recordSale(data);
      if (res?.error) setMsg(res.error);
      else { setMsg("Амжилттай!"); setItems([]); setTimeout(() => setMsg(""), 1500); }
    });
  }

  return (
    <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
      <div className="font-display" style={{ fontSize: 20, marginBottom: 16 }}>БОРЛУУЛАЛТ БҮРТГЭХ</div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {products.map((p) => (
          <button key={p.id} onClick={() => addItem(p)} type="button" style={{ padding: "8px 14px", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text-primary)", fontSize: 13, cursor: "pointer" }}>
            {p.name}
          </button>
        ))}
      </div>

      {items.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          {items.map((item) => (
            <div key={item.productId} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 }}>
              <span>{item.name} ×{item.qty}</span>
              <span>₮{(item.price * item.qty).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 8, borderTop: "1px solid var(--border)" }}>
            <span>Нийт</span>
            <span style={{ color: "var(--success)" }}>₮{total.toLocaleString()}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <select name="method" style={inputStyle}>
          <option value="CASH">Бэлэн мөнгө</option>
          <option value="QPAY">QPay</option>
          <option value="BANK_TRANSFER">Банк шилжүүлэг</option>
          <option value="OTHER">Бусад</option>
        </select>
        {msg && <div style={{ fontSize: 13, color: msg.includes("Амжилт") ? "var(--success)" : "var(--danger)" }}>{msg}</div>}
        <button type="submit" disabled={isPending || items.length === 0} style={{ padding: "12px", background: items.length > 0 ? "var(--accent)" : "var(--bg-elevated)", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: items.length > 0 ? "pointer" : "default" }}>
          {isPending ? "Хадгалж байна..." : "Борлуулалт бүртгэх"}
        </button>
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = { width: "100%", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", color: "var(--text-primary)", fontSize: 14, outline: "none" };
