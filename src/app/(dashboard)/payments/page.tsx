import { prisma } from "@/lib/prisma";
import { formatMNT, daysUntil } from "@/lib/utils";
import PaymentActions from "./PaymentActions";
import Link from "next/link";

type Filter = "all" | "expired" | "expiring" | "active" | "frozen";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  const params = await searchParams;
  const filter = (params.filter ?? "all") as Filter;
  const q = params.q ?? "";

  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const athletes = await prisma.athlete.findMany({
    where: {
      status: { not: "PENDING" },
      ...(q ? { nameMn: { contains: q } } : {}),
    },
    select: {
      id: true,
      nameMn: true,
      phone: true,
      subscription: {
        select: {
          planId: true,
          endDate: true,
          status: true,
          plan: { select: { name: true } },
        },
      },
    },
    orderBy: { nameMn: "asc" },
  });

  const filtered = athletes
    .filter((a) => {
      const sub = a.subscription;
      if (!sub) return filter === "all" || filter === "expired";
      const days = daysUntil(sub.endDate);
      if (filter === "expired") return days < 0 || sub.status === "PAST_DUE";
      if (filter === "expiring") return days >= 0 && days <= 7 && sub.status !== "FROZEN";
      if (filter === "active") return days > 7 && sub.status === "ACTIVE";
      if (filter === "frozen") return sub.status === "FROZEN";
      return true;
    })
    .sort((a, b) => {
      const da = a.subscription ? daysUntil(a.subscription.endDate) : -9999;
      const db = b.subscription ? daysUntil(b.subscription.endDate) : -9999;
      return da - db;
    });

  const [totalActive, totalExpiring, totalExpired, monthRevenue] = await Promise.all([
    prisma.subscription.count({ where: { status: "ACTIVE", endDate: { gt: sevenDaysFromNow } } }),
    prisma.subscription.count({ where: { status: "ACTIVE", endDate: { gte: now, lte: sevenDaysFromNow } } }),
    prisma.subscription.count({ where: { endDate: { lt: now }, status: { not: "FROZEN" } } }),
    prisma.payment.aggregate({ where: { createdAt: { gte: startOfMonth } }, _sum: { amount: true } }),
  ]);

  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
  });

  const filterLabels: Record<Filter, string> = {
    all: "Бүгд",
    expired: "Дууссан",
    expiring: "Дуусах гэж буй",
    active: "Идэвхтэй",
    frozen: "Хөлдөөсөн",
  };

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 className="font-display" style={{ fontSize: 48, margin: 0 }}>ТӨЛБӨРИЙН БАЙДАЛ</h1>
      </div>

      {/* Summary bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "ИДЭВХТЭЙ", value: totalActive, f: "active" as Filter, color: "var(--success)" },
          { label: "ДУУСАХ ГЭЖ БУЙ", value: totalExpiring, f: "expiring" as Filter, color: "var(--warning)" },
          { label: "ХУГАЦАА ДУУССАН", value: totalExpired, f: "expired" as Filter, color: "var(--accent)" },
          { label: "ЭНЭ САРЫН ОРЛОГО", value: formatMNT(monthRevenue._sum.amount ?? 0), f: "all" as Filter, color: "var(--text-primary)" },
        ].map(({ label, value, f, color }) => (
          <Link key={f} href={`/payments?filter=${f}`} style={{ textDecoration: "none" }}>
            <div style={{
              background: filter === f ? "var(--bg-elevated)" : "var(--bg-card)",
              borderRadius: 12,
              padding: "16px 20px",
              border: filter === f ? `1px solid ${color}` : "1px solid var(--border)",
              cursor: "pointer",
            }}>
              <div style={{ fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.1em", marginBottom: 6 }}>{label}</div>
              <div className="font-display" style={{ fontSize: 32, color }}>{value}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Search + filter */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
        <form style={{ flex: 1 }}>
          <input
            name="q"
            defaultValue={q}
            placeholder="Тамирчны нэрээр хайх..."
            style={{
              width: "100%",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "10px 16px",
              color: "var(--text-primary)",
              fontSize: 14,
              outline: "none",
            }}
          />
        </form>
        <div style={{ display: "flex", gap: 8 }}>
          {(Object.keys(filterLabels) as Filter[]).map((f) => (
            <Link key={f} href={`/payments?filter=${f}${q ? `&q=${q}` : ""}`} style={{ textDecoration: "none" }}>
              <div style={{
                padding: "8px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                background: filter === f ? "var(--accent)" : "var(--bg-card)",
                color: "var(--text-primary)",
                border: "1px solid var(--border)",
                cursor: "pointer",
              }}>
                {filterLabels[f]}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: "var(--bg-card)", borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--text-secondary)" }}>
            Тамирчин олдсонгүй
          </div>
        ) : (
          filtered.map((athlete) => {
            const sub = athlete.subscription;
            const days = sub ? daysUntil(sub.endDate) : -9999;
            const statusColor = !sub || days < 0 ? "var(--danger)" : days <= 7 ? "var(--warning)" : "var(--success)";
            const statusText = !sub
              ? "Захиалга байхгүй"
              : sub.status === "FROZEN"
              ? "Хөлдөөсөн"
              : days < 0
              ? `${Math.abs(days)} өдрийн өмнө дууссан`
              : days === 0
              ? "Өнөөдөр дуусна"
              : days <= 7
              ? `${days} өдрийн дараа дуусна`
              : `${days} өдөр үлдлээ`;

            return (
              <div
                key={athlete.id}
                className="row-hover"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "16px 24px",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                {/* Avatar */}
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "var(--bg-elevated)", border: `2px solid ${statusColor}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: statusColor, flexShrink: 0 }}>
                  {athlete.nameMn.charAt(0)}
                </div>

                {/* Name + plan */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{athlete.nameMn}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    {sub?.plan?.name ?? "—"} · {athlete.phone}
                  </div>
                </div>

                {/* Status */}
                <div style={{ textAlign: "right", minWidth: 180 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: statusColor }}>{statusText}</div>
                  {sub && (
                    <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>
                      {new Date(sub.endDate).toLocaleDateString("mn-MN")} хүртэл
                    </div>
                  )}
                </div>

                {/* Action - only pass plain serializable data */}
                <PaymentActions
                  athleteId={athlete.id}
                  athleteName={athlete.nameMn}
                  currentPlanId={athlete.subscription?.planId ?? ""}
                  plans={plans}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
