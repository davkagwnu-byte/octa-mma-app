import { prisma } from "@/lib/prisma";
import { formatMNT } from "@/lib/utils";
import Link from "next/link";
import { Users, AlertCircle, TrendingUp } from "lucide-react";

export default async function DashboardPage() {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [active, expiring, expired, revenue, pending, recentCheckIns, todayCheckIns] = await Promise.all([
    prisma.subscription.count({ where: { status: "ACTIVE", endDate: { gt: sevenDaysFromNow } } }),
    prisma.subscription.count({ where: { status: "ACTIVE", endDate: { gte: now, lte: sevenDaysFromNow } } }),
    prisma.subscription.count({ where: { endDate: { lt: now }, status: { not: "FROZEN" } } }),
    prisma.payment.aggregate({ where: { createdAt: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.athlete.count({ where: { status: "PENDING" } }),
    prisma.checkIn.findMany({
      take: 5,
      orderBy: { checkedAt: "desc" },
      include: { athlete: { select: { nameMn: true } } },
    }),
    prisma.checkIn.count({
      where: { checkedAt: { gte: new Date(now.toDateString()) } },
    }),
  ]);

  const stats = [
    { label: "ИДЭВХТЭЙ", value: active, sub: "гишүүн", color: "var(--success)", icon: Users, href: "/payments?filter=active" },
    { label: "ДУУСАХ ГЭЖ БУЙ", value: expiring, sub: "7 хоногт", color: "var(--warning)", icon: AlertCircle, href: "/payments?filter=expiring" },
    { label: "ХУГАЦАА ДУУССАН", value: expired, sub: "төлбөргүй", color: "var(--accent)", icon: AlertCircle, href: "/payments?filter=expired" },
    { label: "ЭНЭ САР", value: formatMNT(revenue._sum.amount ?? 0), sub: "орлого", color: "var(--text-primary)", icon: TrendingUp, href: "/reports" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 className="font-display" style={{ fontSize: 48, margin: 0, lineHeight: 1 }}>ХЯНАХ САМБАР</h1>
        <p style={{ color: "var(--text-secondary)", marginTop: 6, fontSize: 14 }}>
          {now.toLocaleDateString("mn-MN", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {stats.map(({ label, value, sub, color, href }, i) => (
          <Link key={label} href={href} style={{ textDecoration: "none" }}>
            <div
              className="animate-fade-up card-hover"
              style={{
                background: "var(--bg-card)",
                borderRadius: 16,
                padding: 24,
                animationDelay: `${i * 60}ms`,
                cursor: "pointer",
                border: "1px solid var(--border)",
              }}
            >
              <div style={{ fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.12em", marginBottom: 12 }}>
                {label}
              </div>
              <div className="font-display animate-count" style={{ fontSize: 56, color, lineHeight: 1, marginBottom: 4 }}>
                {value}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{sub}</div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Recent check-ins */}
        <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div className="font-display" style={{ fontSize: 22 }}>ӨНӨӨДРИЙН ИРЦ</div>
            <div style={{ background: "var(--bg-elevated)", borderRadius: 20, padding: "4px 12px", fontSize: 13, color: "var(--accent)" }}>
              {todayCheckIns} тамирчин
            </div>
          </div>
          {recentCheckIns.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Өнөөдөр ирц бүртгэгдээгүй байна</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recentCheckIns.map((c) => (
                <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--bg-elevated)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: "var(--accent)", flexShrink: 0 }}>
                    {c.athlete.nameMn.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{c.athlete.nameMn}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {new Date(c.checkedAt).toLocaleTimeString("mn-MN", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  {c.flagged && (
                    <div style={{ fontSize: 11, color: "var(--danger)", background: "rgba(200,16,46,0.1)", padding: "2px 8px", borderRadius: 4 }}>
                      Дууссан
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          <Link href="/checkin" style={{ display: "block", marginTop: 16, textAlign: "center", padding: "10px", background: "var(--accent)", color: "#fff", borderRadius: 8, textDecoration: "none", fontSize: 14, fontWeight: 600 }}>
            Ирц бүртгэх →
          </Link>
        </div>

        {/* Pending + quick actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {pending > 0 && (
            <Link href="/athletes?filter=pending" style={{ textDecoration: "none" }}>
              <div style={{ background: "rgba(200,16,46,0.08)", border: "1px solid rgba(200,16,46,0.3)", borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 12, color: "var(--accent)", letterSpacing: "0.1em", marginBottom: 8 }}>ХҮЛЭЭГДЭЖ БУЙ</div>
                <div className="font-display" style={{ fontSize: 40, color: "var(--accent)" }}>{pending}</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>шинэ бүртгэл баталгаажуулах хүлээж байна</div>
              </div>
            </Link>
          )}

          <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)", flex: 1 }}>
            <div className="font-display" style={{ fontSize: 22, marginBottom: 16 }}>ХУРДАН ҮЙЛДЭЛ</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "+ Шинэ тамирчин", href: "/athletes/new", color: "var(--bg-elevated)" },
                { label: "+ Төлбөр бүртгэх", href: "/payments", color: "var(--bg-elevated)" },
                { label: "Ирц бүртгэх горим", href: "/checkin", color: "var(--accent)" },
              ].map(({ label, href, color }) => (
                <Link key={href} href={href} style={{ display: "block", padding: "12px 16px", background: color, borderRadius: 8, textDecoration: "none", color: "#fff", fontSize: 14, fontWeight: 600 }}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
