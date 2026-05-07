import { prisma } from "@/lib/prisma";
import { formatMNT } from "@/lib/utils";
import ShopSaleForm from "./ShopSaleForm";
import Link from "next/link";

export default async function ShopPage() {
  const [products, recentSales] = await Promise.all([
    prisma.shopProduct.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, category: true, price: true, stock: true },
    }),
    prisma.shopSale.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        total: true,
        method: true,
        createdAt: true,
        items: { select: { name: true, quantity: true } },
      },
    }),
  ]);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthSales = await prisma.shopSale.aggregate({ where: { createdAt: { gte: startOfMonth } }, _sum: { total: true } });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <h1 className="font-display" style={{ fontSize: 48, margin: 0 }}>ДЭЛГҮҮР</h1>
        <div style={{ background: "var(--bg-card)", borderRadius: 12, padding: "12px 20px", border: "1px solid var(--border)", textAlign: "right" }}>
          <div style={{ fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.1em" }}>ЭНЭ САРЫН БОРЛУУЛАЛТ</div>
          <div className="font-display" style={{ fontSize: 28, color: "var(--success)" }}>{formatMNT(monthSales._sum.total ?? 0)}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Products */}
        <div>
          <div className="font-display" style={{ fontSize: 22, marginBottom: 16 }}>БАРАА</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {products.map((p) => (
              <div key={p.id} style={{ background: "var(--bg-card)", borderRadius: 12, padding: "16px 20px", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{p.category}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 600, color: "var(--success)" }}>{formatMNT(p.price)}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>Үлдэгдэл: {p.stock}</div>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <div style={{ color: "var(--text-secondary)", padding: 20 }}>Бараа бүртгэгдээгүй байна</div>
            )}
          </div>
        </div>

        {/* Sale form + recent */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <ShopSaleForm products={products} />

          <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
            <div className="font-display" style={{ fontSize: 20, marginBottom: 16 }}>СҮҮЛИЙН БОРЛУУЛАЛТ</div>
            {recentSales.map((s) => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
                <div>
                  <div>{s.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{new Date(s.createdAt).toLocaleDateString("mn-MN")} · {s.method}</div>
                </div>
                <div style={{ fontWeight: 600, color: "var(--success)" }}>{formatMNT(s.total)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
