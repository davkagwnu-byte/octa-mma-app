import { prisma } from "@/lib/prisma";
import { formatMNT } from "@/lib/utils";

export default async function ReportsPage() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [thisMonth, lastMonth, byMethod, checkInsThisMonth] = await Promise.all([
    prisma.payment.aggregate({ where: { createdAt: { gte: startOfMonth } }, _sum: { amount: true }, _count: true }),
    prisma.payment.aggregate({ where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } }, _sum: { amount: true }, _count: true }),
    prisma.payment.groupBy({ by: ["method"], where: { createdAt: { gte: startOfMonth } }, _sum: { amount: true }, _count: true }),
    prisma.checkIn.count({ where: { checkedAt: { gte: startOfMonth } } }),
  ]);

  const thisMonthTotal = thisMonth._sum.amount ?? 0;
  const lastMonthTotal = lastMonth._sum.amount ?? 0;
  const maxBar = Math.max(thisMonthTotal, lastMonthTotal, 1);

  const methodLabels: Record<string, string> = {
    CASH: "Бэлэн мөнгө",
    QPAY: "QPay",
    BANK_TRANSFER: "Банк шилжүүлэг",
    KHAN_BANK: "Хаан банк",
    OTHER: "Бусад",
  };

  return (
    <div>
      <h1 className="font-display" style={{ fontSize: 48, marginBottom: 28 }}>ТАЙЛАН</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "ЭНЭ САРЫН ОРЛОГО", value: formatMNT(thisMonthTotal), sub: `${thisMonth._count} гүйлгээ` },
          { label: "ӨНГӨРСӨН САРЫН ОРЛОГО", value: formatMNT(lastMonthTotal), sub: `${lastMonth._count} гүйлгээ` },
          { label: "ЭНЭ САРЫН ИРЦ", value: checkInsThisMonth.toString(), sub: "бүртгэл" },
        ].map(({ label, value, sub }) => (
          <div key={label} style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.1em", marginBottom: 10 }}>{label}</div>
            <div className="font-display" style={{ fontSize: 40 }}>{value}</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Month comparison */}
        <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
          <div className="font-display" style={{ fontSize: 20, marginBottom: 24 }}>ОРЛОГЫН ХАРЬЦУУЛАЛТ</div>
          {[
            { label: now.toLocaleDateString("mn-MN", { month: "long" }), value: thisMonthTotal, color: "var(--accent)" },
            { label: new Date(now.getFullYear(), now.getMonth() - 1).toLocaleDateString("mn-MN", { month: "long" }), value: lastMonthTotal, color: "var(--bg-elevated)" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
                <span style={{ color: "var(--text-secondary)" }}>{label}</span>
                <span style={{ fontWeight: 600 }}>{formatMNT(value)}</span>
              </div>
              <div style={{ background: "var(--bg-elevated)", borderRadius: 4, height: 8, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(value / maxBar) * 100}%`, background: color, borderRadius: 4, transition: "width 0.5s ease" }} />
              </div>
            </div>
          ))}
        </div>

        {/* By method */}
        <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
          <div className="font-display" style={{ fontSize: 20, marginBottom: 24 }}>ТӨЛБӨРИЙН ХЭЛБЭР</div>
          {byMethod.map((m) => (
            <div key={m.method} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
              <span style={{ color: "var(--text-secondary)" }}>{methodLabels[m.method] ?? m.method}</span>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 600 }}>{formatMNT(m._sum.amount ?? 0)}</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{m._count} гүйлгээ</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
