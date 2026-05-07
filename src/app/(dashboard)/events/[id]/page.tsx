import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { MapPin, Calendar, ChevronLeft } from "lucide-react";
import Link from "next/link";
import AddFightForm from "./AddFightForm";
import FightRow from "./FightRow";
import DeleteEventButton from "./DeleteEventButton";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [event, athletes] = await Promise.all([
    prisma.event.findUnique({
      where: { id },
      include: {
        fights: {
          orderBy: { createdAt: "asc" },
          include: {
            athlete: { select: { id: true, nameMn: true, memberId: true, disciplines: true } },
          },
        },
      },
    }),
    prisma.athlete.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, nameMn: true, memberId: true },
      orderBy: { nameMn: "asc" },
    }),
  ]);

  if (!event) notFound();

  const now = new Date();
  const isUpcoming = new Date(event.date) >= now;
  const wins = event.fights.filter((f) => f.result === "W").length;
  const losses = event.fights.filter((f) => f.result === "L").length;
  const draws = event.fights.filter((f) => f.result === "D").length;
  const pending = event.fights.filter((f) => !f.result).length;

  const methodLabels: Record<string, string> = {
    KO: "KO", TKO: "TKO", SUB: "Submission", DECISION: "Decision", NC: "NC",
  };

  // athletes already in this event
  const usedAthleteIds = new Set(event.fights.map((f) => f.athleteId));
  const availableAthletes = athletes.filter((a) => !usedAthleteIds.has(a.id));

  const fightData = event.fights.map((f) => ({
    id: f.id,
    eventId: event.id,
    opponent: f.opponent,
    weightClass: f.weightClass,
    result: f.result,
    method: f.method,
    round: f.round,
    timeInRound: f.timeInRound,
    notes: f.notes,
    athleteId: f.athlete.id,
    athleteNameMn: f.athlete.nameMn,
    athleteMemberId: f.athlete.memberId,
    athleteDisciplines: f.athlete.disciplines,
  }));

  return (
    <div style={{ maxWidth: 960, margin: "0 auto" }}>
      {/* Back + Delete */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <Link href="/events" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-secondary)", textDecoration: "none" }}>
          <ChevronLeft size={14} /> Тэмцээнүүд
        </Link>
        <DeleteEventButton eventId={id} />
      </div>

      {/* Header */}
      <div style={{ background: "var(--bg-card)", borderRadius: 20, padding: 32, border: "1px solid var(--border)", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{
                fontSize: 11, fontWeight: 700, letterSpacing: "0.1em",
                padding: "3px 10px", borderRadius: 4,
                background: isUpcoming ? "rgba(200,16,46,0.15)" : "var(--bg-elevated)",
                color: isUpcoming ? "var(--accent)" : "var(--text-secondary)",
              }}>
                {isUpcoming ? "ИРЭХ ТЭМЦЭЭН" : "ДУУССАН"}
              </span>
            </div>
            <h1 className="font-display" style={{ fontSize: 44, margin: "0 0 12px", lineHeight: 1 }}>{event.name}</h1>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 14, color: "var(--text-secondary)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Calendar size={14} />
                {new Date(event.date).toLocaleDateString("mn-MN", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}
              </span>
              {event.location && (
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={14} />
                  {event.location}
                </span>
              )}
            </div>
            {event.description && (
              <p style={{ marginTop: 12, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{event.description}</p>
            )}
          </div>

          {/* Stats */}
          {event.fights.length > 0 && (
            <div style={{ display: "flex", gap: 24 }}>
              {isUpcoming ? (
                <div style={{ textAlign: "center" }}>
                  <div className="font-display" style={{ fontSize: 52, color: "var(--accent)", lineHeight: 1 }}>{event.fights.length}</div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>ТАМИРЧИН</div>
                </div>
              ) : (
                <>
                  <div style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: 52, color: "var(--success)", lineHeight: 1 }}>{wins}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>ЯЛАЛТ</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div className="font-display" style={{ fontSize: 52, color: "var(--danger)", lineHeight: 1 }}>{losses}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>ЯЛАГДАЛ</div>
                  </div>
                  {draws > 0 && (
                    <div style={{ textAlign: "center" }}>
                      <div className="font-display" style={{ fontSize: 52, color: "var(--warning)", lineHeight: 1 }}>{draws}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>ТЭНЦЭЛ</div>
                    </div>
                  )}
                  {pending > 0 && (
                    <div style={{ textAlign: "center" }}>
                      <div className="font-display" style={{ fontSize: 52, color: "var(--text-secondary)", lineHeight: 1 }}>{pending}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>ХҮЛЭЭГДЭЖ БУЙ</div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Fights list */}
      <div style={{ marginBottom: 24 }}>
        <div className="font-display" style={{ fontSize: 22, marginBottom: 14 }}>
          ТАМИРЧДЫН ЖАГСААЛТ — {event.fights.length > 0 ? `${event.fights.length} тамирчин` : "Одоохондоо хоосон"}
        </div>

        {event.fights.length === 0 ? (
          <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 40, textAlign: "center", border: "1px solid var(--border)", color: "var(--text-secondary)", fontSize: 14 }}>
            Тамирчин нэмнэ үү
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {fightData.map((f) => (
              <FightRow key={f.id} fight={f} isUpcoming={isUpcoming} />
            ))}
          </div>
        )}
      </div>

      {/* Add fighter */}
      <AddFightForm eventId={event.id} athletes={availableAthletes} isUpcoming={isUpcoming} />
    </div>
  );
}
