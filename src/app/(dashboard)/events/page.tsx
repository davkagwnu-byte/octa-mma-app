import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Calendar, MapPin, ChevronRight, Plus } from "lucide-react";

export default async function EventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { date: "desc" },
    include: {
      fights: {
        select: {
          result: true,
          athlete: { select: { nameMn: true } },
        },
      },
    },
  });

  const now = new Date();
  const upcoming = events.filter((e) => new Date(e.date) >= now);
  const past = events.filter((e) => new Date(e.date) < now);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h1 className="font-display" style={{ fontSize: 48, margin: 0, lineHeight: 1 }}>ТЭМЦЭЭНҮҮД</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: 6, fontSize: 14 }}>
            {upcoming.length} ирэх · {past.length} өнгөрсөн
          </p>
        </div>
        <Link
          href="/events/new"
          style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 24px", background: "var(--accent)", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: 700, fontSize: 14 }}
        >
          <Plus size={16} />
          Тэмцээн нэмэх
        </Link>
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent)" }} />
            <div className="font-display" style={{ fontSize: 18, color: "var(--text-secondary)" }}>ИРЭХ ТЭМЦЭЭНҮҮД</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {upcoming.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((e) => (
              <EventCard key={e.id} event={e} isUpcoming />
            ))}
          </div>
        </div>
      )}

      {/* Past */}
      {past.length > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--text-secondary)" }} />
            <div className="font-display" style={{ fontSize: 18, color: "var(--text-secondary)" }}>ӨНГӨРСӨН ТЭМЦЭЭНҮҮД</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {past.map((e) => (
              <EventCard key={e.id} event={e} isUpcoming={false} />
            ))}
          </div>
        </div>
      )}

      {events.length === 0 && (
        <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-secondary)" }}>
          <div className="font-display" style={{ fontSize: 32, marginBottom: 12 }}>ТЭМЦЭЭН БАЙХГҮЙ</div>
          <p style={{ fontSize: 14, marginBottom: 24 }}>Эхний тэмцээнээ нэмж эхлээрэй</p>
          <Link href="/events/new" style={{ padding: "12px 24px", background: "var(--accent)", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
            + Тэмцээн нэмэх
          </Link>
        </div>
      )}
    </div>
  );
}

type EventWithFights = {
  id: string;
  name: string;
  date: Date;
  location: string | null;
  description: string | null;
  fights: { result: string | null; athlete: { nameMn: string } }[];
};

function EventCard({ event: e, isUpcoming }: { event: EventWithFights; isUpcoming: boolean }) {
  const wins = e.fights.filter((f) => f.result === "W").length;
  const losses = e.fights.filter((f) => f.result === "L").length;
  const draws = e.fights.filter((f) => f.result === "D").length;
  const pending = e.fights.filter((f) => !f.result).length;
  const totalFighters = e.fights.length;

  const eventDate = new Date(e.date);
  const daysLeft = Math.ceil((eventDate.getTime() - Date.now()) / 86400000);

  return (
    <Link href={`/events/${e.id}`} style={{ textDecoration: "none" }}>
      <div
        className="card-hover"
        style={{
          background: "var(--bg-card)",
          border: isUpcoming ? "1px solid rgba(200,16,46,0.3)" : "1px solid var(--border)",
          borderRadius: 16,
          padding: "20px 24px",
          display: "flex",
          alignItems: "center",
          gap: 24,
          cursor: "pointer",
        }}
      >
        {/* Date block */}
        <div style={{ textAlign: "center", minWidth: 56 }}>
          <div className="font-display" style={{ fontSize: 40, lineHeight: 1, color: isUpcoming ? "var(--accent)" : "var(--text-secondary)" }}>
            {eventDate.getDate()}
          </div>
          <div style={{ fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {eventDate.toLocaleDateString("mn-MN", { month: "short" })}
          </div>
          <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
            {eventDate.getFullYear()}
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 48, background: "var(--border)" }} />

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            {isUpcoming && daysLeft <= 30 && (
              <span style={{ fontSize: 11, background: "rgba(200,16,46,0.15)", color: "var(--accent)", padding: "2px 8px", borderRadius: 4, fontWeight: 700 }}>
                {daysLeft === 0 ? "ӨНӨӨДӨР" : `${daysLeft} өдрийн дараа`}
              </span>
            )}
            {!isUpcoming && (
              <span style={{ fontSize: 11, background: "var(--bg-elevated)", color: "var(--text-secondary)", padding: "2px 8px", borderRadius: 4 }}>
                Дууссан
              </span>
            )}
          </div>
          <div className="font-display" style={{ fontSize: 24, lineHeight: 1.2, marginBottom: 6 }}>{e.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: "var(--text-secondary)" }}>
            {e.location && (
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <MapPin size={12} />
                {e.location}
              </span>
            )}
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Calendar size={12} />
              {totalFighters} тамирчин
            </span>
          </div>
        </div>

        {/* Results summary */}
        {totalFighters > 0 && (
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            {isUpcoming && pending > 0 ? (
              <div style={{ textAlign: "center" }}>
                <div className="font-display" style={{ fontSize: 32, color: "var(--text-secondary)" }}>{pending}</div>
                <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>тэмцэгч</div>
              </div>
            ) : (
              <>
                {wins > 0 && (
                  <div style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: 32, color: "var(--success)" }}>{wins}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>ЯЛАЛТ</div>
                  </div>
                )}
                {losses > 0 && (
                  <div style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: 32, color: "var(--danger)" }}>{losses}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>ЯЛАГДАЛ</div>
                  </div>
                )}
                {draws > 0 && (
                  <div style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: 32, color: "var(--warning)" }}>{draws}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>ТЭНЦЭЛ</div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <ChevronRight size={20} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
      </div>
    </Link>
  );
}
