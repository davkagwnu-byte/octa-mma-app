"use client";
import { useState, useTransition } from "react";
import { addFight } from "../new/actions";
import { Plus, ChevronDown } from "lucide-react";

type Athlete = { id: string; nameMn: string; memberId: string };

export default function AddFightForm({
  eventId,
  athletes,
  isUpcoming,
}: {
  eventId: string;
  athletes: Athlete[];
  isUpcoming: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState("");
  const [selectedResult, setSelectedResult] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await addFight(data);
      if (res?.error) {
        setMsg(res.error);
      } else {
        setOpen(false);
        setMsg("");
        setSelectedResult("");
        (e.target as HTMLFormElement).reset();
      }
    });
  }

  return (
    <div style={{ background: "var(--bg-card)", borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden" }}>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          padding: "16px 24px",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          color: "var(--text-primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Plus size={16} style={{ color: "var(--accent)" }} />
          Тамирчин нэмэх
        </span>
        <ChevronDown size={16} style={{ color: "var(--text-secondary)", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
      </button>

      {open && (
        <form onSubmit={handleSubmit} style={{ padding: "0 24px 24px", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 16 }}>
          <input type="hidden" name="eventId" value={eventId} />

          <div style={{ paddingTop: 20 }}>
            <label style={labelStyle}>Тамирчин *</label>
            {athletes.length === 0 ? (
              <div style={{ fontSize: 13, color: "var(--text-secondary)", padding: "10px 0" }}>
                Бүх идэвхтэй тамирчид нэмэгдсэн байна
              </div>
            ) : (
              <select name="athleteId" required style={inputStyle}>
                <option value="">— Тамирчин сонгох —</option>
                {athletes.map((a) => (
                  <option key={a.id} value={a.id}>{a.nameMn} ({a.memberId})</option>
                ))}
              </select>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Өрсөлдөгч *</label>
              <input name="opponent" required placeholder="Өрсөлдөгчийн нэр" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Жин (кг)</label>
              <input name="weightClass" type="number" step="0.5" placeholder="70" style={inputStyle} />
            </div>
          </div>

          {/* Result — optional (for past events) */}
          {!isUpcoming && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                <div>
                  <label style={labelStyle}>Үр дүн</label>
                  <select name="result" value={selectedResult} onChange={(e) => setSelectedResult(e.target.value)} style={inputStyle}>
                    <option value="">— TBD —</option>
                    <option value="W">Ялалт (W)</option>
                    <option value="L">Ялагдал (L)</option>
                    <option value="D">Тэнцэл (D)</option>
                    <option value="NC">NC</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Арга</label>
                  <select name="method" style={inputStyle}>
                    <option value="">—</option>
                    <option value="KO">KO</option>
                    <option value="TKO">TKO</option>
                    <option value="SUB">Submission</option>
                    <option value="DECISION">Decision</option>
                    <option value="NC">NC</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Раунд</label>
                  <input name="round" type="number" min="1" max="5" placeholder="1" style={inputStyle} />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 14 }}>
                <div>
                  <label style={labelStyle}>Цаг (жишээ: 2:34)</label>
                  <input name="timeInRound" placeholder="2:34" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Тэмдэглэл</label>
                  <input name="notes" placeholder="Нэмэлт тэмдэглэл..." style={inputStyle} />
                </div>
              </div>
            </>
          )}

          {msg && (
            <div style={{ fontSize: 13, color: "var(--danger)", background: "rgba(200,16,46,0.1)", padding: "8px 12px", borderRadius: 8 }}>
              {msg}
            </div>
          )}

          <div style={{ display: "flex", gap: 12, paddingTop: 4 }}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{ flex: 1, padding: "12px", background: "var(--bg-elevated)", color: "var(--text-secondary)", border: "none", borderRadius: 10, cursor: "pointer", fontSize: 14 }}
            >
              Болих
            </button>
            <button
              type="submit"
              disabled={isPending || athletes.length === 0}
              style={{ flex: 2, padding: "12px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 700, opacity: athletes.length === 0 ? 0.5 : 1 }}
            >
              {isPending ? "Нэмж байна..." : "Тамирчин нэмэх"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: 12, color: "var(--text-secondary)", marginBottom: 6 };
const inputStyle: React.CSSProperties = { width: "100%", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", color: "var(--text-primary)", fontSize: 14, outline: "none" };
