import { prisma } from "@/lib/prisma";
import { daysUntil } from "@/lib/utils";
import Link from "next/link";

export default async function AthletesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  const params = await searchParams;
  const filter = params.filter ?? "all";
  const q = params.q ?? "";

  const athletes = await prisma.athlete.findMany({
    where: {
      ...(q ? { nameMn: { contains: q } } : {}),
      ...(filter === "pending" ? { status: "PENDING" } : {}),
    },
    select: {
      id: true,
      nameMn: true,
      memberId: true,
      status: true,
      subscription: {
        select: {
          endDate: true,
          status: true,
          plan: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <h1 className="font-display" style={{ fontSize: 48, margin: 0 }}>ТАМИРЧИД</h1>
        <Link href="/athletes/new" style={{ padding: "12px 24px", background: "var(--accent)", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
          + Шинэ тамирчин
        </Link>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <form style={{ flex: 1 }}>
          <input
            name="q"
            defaultValue={q}
            placeholder="Нэрээр хайх..."
            style={{ width: "100%", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 16px", color: "var(--text-primary)", fontSize: 14, outline: "none" }}
          />
        </form>
        <div style={{ display: "flex", gap: 8 }}>
          {[["all", "Бүгд"], ["pending", "Хүлээгдэж буй"], ["active", "Идэвхтэй"]].map(([f, label]) => (
            <Link
              key={f}
              href={`/athletes?filter=${f}`}
              style={{ padding: "8px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: filter === f ? "var(--accent)" : "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border)", textDecoration: "none" }}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {athletes.map((a) => {
          const sub = a.subscription;
          const days = sub ? daysUntil(sub.endDate) : -1;
          const color =
            a.status === "PENDING"
              ? "var(--text-secondary)"
              : !sub || days < 0
              ? "var(--danger)"
              : days <= 7
              ? "var(--warning)"
              : "var(--success)";
          const statusLabel =
            a.status === "PENDING"
              ? "Хүлээгдэж буй"
              : !sub || days < 0
              ? "Дууссан"
              : days <= 7
              ? `${days}ө үлдлээ`
              : "Идэвхтэй";

          return (
            <Link key={a.id} href={`/athletes/${a.id}`} style={{ textDecoration: "none" }}>
              <div
                className="card-hover"
                style={{ background: "var(--bg-card)", borderRadius: 16, padding: 20, border: "1px solid var(--border)", cursor: "pointer" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                  <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--bg-elevated)", border: `2px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color, flexShrink: 0 }}>
                    {a.nameMn.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{a.nameMn}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{a.memberId}</div>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{sub?.plan?.name ?? "Захиалга байхгүй"}</div>
                  <div style={{ fontSize: 12, color, fontWeight: 600 }}>{statusLabel}</div>
                </div>
              </div>
            </Link>
          );
        })}
        {athletes.length === 0 && (
          <div style={{ color: "var(--text-secondary)", padding: 20 }}>Тамирчин олдсонгүй</div>
        )}
      </div>
    </div>
  );
}
