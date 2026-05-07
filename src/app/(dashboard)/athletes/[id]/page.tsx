import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatMNT, formatDate, daysUntil } from "@/lib/utils";
import Link from "next/link";

export default async function AthleteProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const athlete = await prisma.athlete.findUnique({
    where: { id },
    include: {
      subscription: { include: { plan: true } },
      payments: { orderBy: { createdAt: "desc" } },
      checkIns: { orderBy: { checkedAt: "desc" }, take: 20 },
      fightRecords: { orderBy: { fightDate: "desc" } },
    },
  });
  if (!athlete) notFound();

  const sub = athlete.subscription;
  const days = sub ? daysUntil(sub.endDate) : -1;
  const statusColor =
    !sub || days < 0 ? "var(--danger)" : days <= 7 ? "var(--warning)" : "var(--success)";
  const statusText =
    !sub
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

  const thisMonthCheckIns = athlete.checkIns.filter(
    (c) => new Date(c.checkedAt) >= new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  ).length;

  const expLabels: Record<string, string> = {
    BEGINNER: "Анхан шат",
    INTERMEDIATE: "Дунд шат",
    ADVANCED: "Ахисан шат",
    COMPETITOR: "Тэмцэгч",
  };

  return (
    <div style={{ maxWidth: 900 }}>
      {/* Back */}
      <Link href="/athletes" style={{ fontSize: 13, color: "var(--text-secondary)", textDecoration: "none", marginBottom: 20, display: "inline-block" }}>
        ← Тамирчдын жагсаалт
      </Link>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 32, marginTop: 8 }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--bg-card)", border: `3px solid ${statusColor}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700, color: statusColor, flexShrink: 0 }}>
          {athlete.nameMn.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <h1 className="font-display" style={{ fontSize: 48, margin: 0, lineHeight: 1 }}>{athlete.nameMn}</h1>
          <div style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>
            {athlete.memberId} · {athlete.phone}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: statusColor }}>{statusText}</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
            {sub?.plan?.name ?? "Захиалга байхгүй"}
          </div>
          {sub && (
            <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
              {formatDate(sub.endDate)} хүртэл
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Info */}
        <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
          <div className="font-display" style={{ fontSize: 20, marginBottom: 16 }}>МЭДЭЭЛЭЛ</div>
          {[
            ["Хүйс", athlete.gender === "MALE" ? "Эрэгтэй" : athlete.gender === "FEMALE" ? "Эмэгтэй" : "—"],
            ["Төрсөн огноо", athlete.dateOfBirth ? formatDate(athlete.dateOfBirth) : "—"],
            ["Дүүрэг / Хороо", [athlete.district, athlete.khoroo].filter(Boolean).join(", ") || "—"],
            ["Цусны бүлэг", athlete.bloodType ?? "—"],
            ["Жин", athlete.weight ? `${athlete.weight} кг` : "—"],
            ["Туршлага", athlete.experience ? (expLabels[athlete.experience] ?? athlete.experience) : "—"],
            ["Чиглэл", athlete.disciplines ?? "—"],
            ["Яаралтай холбоо", athlete.emergencyName ? `${athlete.emergencyName} (${athlete.emergencyRel ?? ""}) ${athlete.emergencyPhone ?? ""}` : "—"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
              <span style={{ color: "var(--text-secondary)" }}>{k}</span>
              <span style={{ fontWeight: 500, textAlign: "right", maxWidth: "60%" }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Payment history */}
        <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
          <div className="font-display" style={{ fontSize: 20, marginBottom: 16 }}>ТӨЛБӨРИЙН ТҮҮХ</div>
          {athlete.payments.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Төлбөрийн бүртгэл байхгүй</p>
          ) : (
            <div>
              {athlete.payments.map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--success)" }}>{formatMNT(p.amount)}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {formatDate(p.date)} · {
                        { CASH: "Бэлэн", QPAY: "QPay", BANK_TRANSFER: "Банк", KHAN_BANK: "Хаан", OTHER: "Бусад" }[p.method] ?? p.method
                      }
                    </div>
                  </div>
                  {p.reference && (
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{p.reference}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Attendance */}
        <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
          <div className="font-display" style={{ fontSize: 20, marginBottom: 16 }}>ИРЦ</div>
          <div style={{ display: "flex", gap: 24, marginBottom: 20 }}>
            <div style={{ textAlign: "center" }}>
              <div className="font-display" style={{ fontSize: 48, color: "var(--accent)", lineHeight: 1 }}>
                {athlete.checkIns.length}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>Нийт</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div className="font-display" style={{ fontSize: 48, lineHeight: 1 }}>{thisMonthCheckIns}</div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>Энэ сар</div>
            </div>
          </div>
          {athlete.checkIns.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Ирцийн бүртгэл байхгүй</p>
          ) : (
            athlete.checkIns.slice(0, 10).map((c) => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span>{formatDate(c.checkedAt)}</span>
                <span style={{ color: c.flagged ? "var(--danger)" : "var(--text-secondary)" }}>
                  {new Date(c.checkedAt).toLocaleTimeString("mn-MN", { hour: "2-digit", minute: "2-digit" })}
                  {c.flagged && " ⚠"}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Fight records (competitors only) */}
        {(athlete.isCompetitor || athlete.fightRecords.length > 0) && (
          <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
            <div className="font-display" style={{ fontSize: 20, marginBottom: 16 }}>ТЭМЦЛИЙН БҮРТГЭЛ</div>
            {athlete.fightRecords.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Тэмцлийн бүртгэл байхгүй</p>
            ) : (
              <>
                <div style={{ display: "flex", gap: 20, marginBottom: 16 }}>
                  {[
                    { label: "ЯЛАЛТ", value: athlete.fightRecords.filter((f) => f.result === "W" && !f.isUpcoming).length, color: "var(--success)" },
                    { label: "ЯЛАГДАЛ", value: athlete.fightRecords.filter((f) => f.result === "L" && !f.isUpcoming).length, color: "var(--danger)" },
                    { label: "ТЭНЦЭЛ", value: athlete.fightRecords.filter((f) => f.result === "D" && !f.isUpcoming).length, color: "var(--warning)" },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ textAlign: "center" }}>
                      <div className="font-display" style={{ fontSize: 40, color, lineHeight: 1 }}>{value}</div>
                      <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{label}</div>
                    </div>
                  ))}
                </div>
                {athlete.fightRecords.map((f) => (
                  <div key={f.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ fontWeight: 600 }}>
                        {f.isUpcoming ? "🔜 " : ""}{f.opponent ?? "—"}
                      </div>
                      {!f.isUpcoming && f.result && (
                        <div style={{ color: f.result === "W" ? "var(--success)" : f.result === "L" ? "var(--danger)" : "var(--warning)", fontWeight: 700 }}>
                          {f.result} {f.method ? `· ${f.method}` : ""}
                          {f.round ? ` R${f.round}` : ""}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                      {f.eventName ?? ""}{f.fightDate ? ` · ${formatDate(f.fightDate)}` : ""}
                      {f.weightClass ? ` · ${f.weightClass}кг` : ""}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
