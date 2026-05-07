import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default async function CompetitorsPage() {
  const competitors = await prisma.athlete.findMany({
    where: { isCompetitor: true },
    include: { fightRecords: { orderBy: { fightDate: "desc" } } },
    orderBy: { nameMn: "asc" },
  });

  return (
    <div>
      <h1 className="font-display" style={{ fontSize: 48, marginBottom: 28 }}>ТЭМЦЭГЧИД</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
        {competitors.map((a) => {
          const wins = a.fightRecords.filter((f) => f.result === "W").length;
          const losses = a.fightRecords.filter((f) => f.result === "L").length;
          const draws = a.fightRecords.filter((f) => f.result === "D").length;
          const upcoming = a.fightRecords.find((f) => f.isUpcoming);
          return (
            <Link key={a.id} href={`/athletes/${a.id}`} style={{ textDecoration: "none" }}>
              <div className="card-hover" style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div>
                    <div className="font-display" style={{ fontSize: 24 }}>{a.nameMn}</div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{a.disciplines}</div>
                  </div>
                  {a.fightRecords[0]?.weightClass && (
                    <div style={{ background: "var(--bg-elevated)", borderRadius: 8, padding: "4px 12px", fontSize: 13 }}>
                      {a.fightRecords[0].weightClass}кг
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
                  <div style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: 36, color: "var(--success)" }}>{wins}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>ЯЛАЛТ</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: 36, color: "var(--danger)" }}>{losses}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>ЯЛАГДАЛ</div>
                  </div>
                  {draws > 0 && (
                    <div style={{ textAlign: "center" }}>
                      <div className="font-display" style={{ fontSize: 36, color: "var(--warning)" }}>{draws}</div>
                      <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>ТЭНЦЭЛ</div>
                    </div>
                  )}
                </div>

                {upcoming && (
                  <div style={{ background: "rgba(200,16,46,0.1)", border: "1px solid rgba(200,16,46,0.3)", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
                    <span style={{ color: "var(--accent)", fontWeight: 600 }}>Дараагийн тэмцэл: </span>
                    {upcoming.fightDate ? formatDate(upcoming.fightDate) : "—"} · {upcoming.eventName}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
        {competitors.length === 0 && (
          <div style={{ color: "var(--text-secondary)", padding: 40 }}>Тэмцэгч бүртгэгдээгүй байна</div>
        )}
      </div>
    </div>
  );
}
