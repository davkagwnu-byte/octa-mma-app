import { prisma } from "@/lib/prisma";
import { formatMNT } from "@/lib/utils";

export default async function PayrollPage() {
  const coaches = await prisma.user.findMany({ where: { role: "COACH" } });

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const sessions = await prisma.classSession.findMany({
    where: { date: { gte: startOfMonth } },
    include: { checkIns: true },
  });

  return (
    <div>
      <h1 className="font-display" style={{ fontSize: 48, marginBottom: 8 }}>ДАСГАЛЖУУЛАГЧИЙН ЦАЛИН</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: 28 }}>
        {now.toLocaleDateString("mn-MN", { year: "numeric", month: "long" })}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 16 }}>
        {coaches.map((coach) => {
          const coachSessions = sessions.filter((s) => s.coachName === coach.name);
          const totalClasses = coachSessions.length;
          const totalAttendees = coachSessions.reduce((sum, s) => sum + s.checkIns.length, 0);
          const perClass = 50000;
          const perHead = 3000;
          const total = totalClasses * perClass + totalAttendees * perHead;

          return (
            <div key={coach.id} style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
              <div className="font-display" style={{ fontSize: 28, marginBottom: 4 }}>{coach.name}</div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 20 }}>Дасгалжуулагч</div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                <div style={{ background: "var(--bg-elevated)", borderRadius: 10, padding: 16 }}>
                  <div className="font-display" style={{ fontSize: 36 }}>{totalClasses}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>Хичээл</div>
                </div>
                <div style={{ background: "var(--bg-elevated)", borderRadius: 10, padding: 16 }}>
                  <div className="font-display" style={{ fontSize: 36 }}>{totalAttendees}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>Тамирчин</div>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ color: "var(--text-secondary)" }}>{totalClasses} хичээл × {formatMNT(perClass)}</span>
                  <span>{formatMNT(totalClasses * perClass)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ color: "var(--text-secondary)" }}>{totalAttendees} тамирчин × {formatMNT(perHead)}</span>
                  <span>{formatMNT(totalAttendees * perHead)}</span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>НИЙТ</div>
                  <div className="font-display" style={{ fontSize: 36, color: "var(--success)" }}>{formatMNT(total)}</div>
                </div>
                <button style={{ padding: "10px 20px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                  Олгосон гэж тэмдэглэх
                </button>
              </div>
            </div>
          );
        })}
        {coaches.length === 0 && (
          <div style={{ color: "var(--text-secondary)", padding: 40 }}>Дасгалжуулагч бүртгэгдээгүй байна</div>
        )}
      </div>
    </div>
  );
}
