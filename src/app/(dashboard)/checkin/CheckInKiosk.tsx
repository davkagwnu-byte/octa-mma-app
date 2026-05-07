"use client";
import { useState, useEffect, useRef, useTransition } from "react";
import { checkInAthlete, searchAthletes } from "./actions";

type AthleteResult = {
  id: string;
  memberId: string;
  nameMn: string;
  phone: string;
  status: string;
  subscription: {
    endDate: Date;
    status: string;
    plan: { name: string } | null;
  } | null;
};

type CheckInStatus = "idle" | "green" | "yellow" | "red";

export default function CheckInKiosk() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AthleteResult[]>([]);
  const [kioskStatus, setKioskStatus] = useState<CheckInStatus>("idle");
  const [checkedAthlete, setCheckedAthlete] = useState<AthleteResult | null>(null);
  const [recentCheckIns, setRecentCheckIns] = useState<{ name: string; time: string }[]>([]);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [kioskStatus]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      const data = await searchAthletes(query);
      setResults(data as AthleteResult[]);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  function daysUntil(date: Date): number {
    const diff = new Date(date).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  function handleCheckIn(athlete: AthleteResult) {
    startTransition(async () => {
      await checkInAthlete(athlete.id);
      const sub = athlete.subscription;
      const days = sub ? daysUntil(sub.endDate) : -1;
      let status: CheckInStatus = "green";
      if (!sub || days < 0) status = "red";
      else if (days <= 7) status = "yellow";

      setCheckedAthlete(athlete);
      setKioskStatus(status);
      setQuery("");
      setResults([]);
      setRecentCheckIns((prev) => [
        { name: athlete.nameMn, time: new Date().toLocaleTimeString("mn-MN", { hour: "2-digit", minute: "2-digit" }) },
        ...prev.slice(0, 4),
      ]);

      setTimeout(() => {
        setKioskStatus("idle");
        setCheckedAthlete(null);
        inputRef.current?.focus();
      }, 2500);
    });
  }

  const bgColor = kioskStatus === "green" ? "#003d1a" : kioskStatus === "yellow" ? "#3d2e00" : kioskStatus === "red" ? "#3d0008" : "var(--bg-base)";
  const accentColor = kioskStatus === "green" ? "var(--success)" : kioskStatus === "yellow" ? "var(--warning)" : kioskStatus === "red" ? "var(--danger)" : "var(--text-secondary)";

  return (
    <div style={{ position: "fixed", inset: 0, background: bgColor, display: "flex", transition: "background 0.3s", zIndex: 50 }}>
      {/* Main area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }}>
        {kioskStatus === "idle" ? (
          <>
            <div className="font-display" style={{ fontSize: 72, marginBottom: 8, color: "var(--text-primary)" }}>OCTA</div>
            <div style={{ fontSize: 14, color: "var(--text-secondary)", letterSpacing: "0.2em", marginBottom: 48 }}>MARTIAL ARTS ACADEMY</div>

            <div style={{ width: "100%", maxWidth: 480 }}>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Нэр бичих эсвэл QR уншуулах..."
                style={{
                  width: "100%",
                  background: "var(--bg-card)",
                  border: "2px solid var(--border)",
                  borderRadius: 16,
                  padding: "20px 24px",
                  color: "var(--text-primary)",
                  fontSize: 22,
                  outline: "none",
                  textAlign: "center",
                  letterSpacing: "0.02em",
                }}
                autoComplete="off"
              />

              {results.length > 0 && (
                <div style={{ marginTop: 12, background: "var(--bg-card)", borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden" }}>
                  {results.map((a) => {
                    const days = a.subscription ? daysUntil(a.subscription.endDate) : -1;
                    const color = !a.subscription || days < 0 ? "var(--danger)" : days <= 7 ? "var(--warning)" : "var(--success)";
                    return (
                      <button
                        key={a.id}
                        onClick={() => handleCheckIn(a)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          padding: "18px 24px",
                          width: "100%",
                          background: "transparent",
                          border: "none",
                          borderBottom: "1px solid var(--border)",
                          cursor: "pointer",
                          color: "var(--text-primary)",
                          textAlign: "left",
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.background = "var(--bg-elevated)")}
                        onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--bg-elevated)", border: `2px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color, flexShrink: 0 }}>
                          {a.nameMn.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize: 18, fontWeight: 700 }}>{a.nameMn}</div>
                          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                            {a.subscription?.plan?.name ?? "Захиалга байхгүй"} · {a.memberId}
                          </div>
                        </div>
                        <div style={{ marginLeft: "auto", fontSize: 13, color }}>
                          {!a.subscription || days < 0 ? "Дууссан" : `${days}ө`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="animate-fade-up" style={{ textAlign: "center" }}>
            <div style={{ width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.08)", border: `4px solid ${accentColor}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 700, color: accentColor, margin: "0 auto 32px" }}>
              {checkedAthlete?.nameMn.charAt(0)}
            </div>
            <div className="font-display" style={{ fontSize: 64, color: accentColor, lineHeight: 1, marginBottom: 8 }}>
              {checkedAthlete?.nameMn}
            </div>
            <div style={{ fontSize: 18, color: "var(--text-secondary)", marginBottom: 16 }}>
              {checkedAthlete?.subscription?.plan?.name ?? "—"}
            </div>
            <div className="font-display" style={{ fontSize: 32, color: accentColor }}>
              {kioskStatus === "green" ? "ТАВТАЙ МОРИЛ!" : kioskStatus === "yellow" ? "СУНГАЛТ ДУУСАХ ГЭЖ БАЙНА" : "СУНГАЛТ ДУУССАН"}
            </div>
            {kioskStatus === "yellow" && checkedAthlete?.subscription && (
              <div style={{ marginTop: 8, fontSize: 16, color: "var(--warning)" }}>
                {Math.ceil((new Date(checkedAthlete.subscription.endDate).getTime() - Date.now()) / 86400000)} өдөр үлдлээ
              </div>
            )}
            {kioskStatus === "red" && (
              <div style={{ marginTop: 8, fontSize: 16, color: "var(--danger)" }}>Ажилтантай холбогдоно уу</div>
            )}
          </div>
        )}
      </div>

      {/* Recent check-ins ticker */}
      <div style={{ width: 220, borderLeft: "1px solid var(--border)", padding: 20, display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.12em", marginBottom: 12 }}>СҮҮЛИЙН ИРЦ</div>
        {recentCheckIns.map((c, i) => (
          <div key={i} style={{ padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{c.name}</div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{c.time}</div>
          </div>
        ))}
        {recentCheckIns.length === 0 && (
          <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Одоохондоо бүртгэл байхгүй</div>
        )}
      </div>
    </div>
  );
}
