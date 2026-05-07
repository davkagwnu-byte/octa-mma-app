"use client";
import { useState, useTransition } from "react";
import { updateFightResult, deleteFight } from "../new/actions";
import { Pencil, Trash2, Check, X } from "lucide-react";

type Fight = {
  id: string;
  eventId: string;
  opponent: string;
  weightClass: number | null;
  result: string | null;
  method: string | null;
  round: number | null;
  timeInRound: string | null;
  notes: string | null;
  athleteId: string;
  athleteNameMn: string;
  athleteMemberId: string;
  athleteDisciplines: string | null;
};

const RESULTS = [
  { value: "W", label: "Ялалт (W)", color: "var(--success)" },
  { value: "L", label: "Ялагдал (L)", color: "var(--danger)" },
  { value: "D", label: "Тэнцэл (D)", color: "var(--warning)" },
  { value: "NC", label: "NC", color: "var(--text-secondary)" },
];

const METHODS = ["KO", "TKO", "SUB", "DECISION", "NC"];

export default function FightRow({ fight: f, isUpcoming }: { fight: Fight; isUpcoming: boolean }) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState("");

  const resultColor = f.result === "W" ? "var(--success)" : f.result === "L" ? "var(--danger)" : f.result === "D" ? "var(--warning)" : "var(--text-secondary)";

  function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateFightResult(data);
      if (res?.error) setMsg(res.error);
      else { setEditing(false); setMsg(""); }
    });
  }

  function handleDelete() {
    if (!confirm(`"${f.athleteNameMn}" vs "${f.opponent}" тэмцлийг устгах уу?`)) return;
    startTransition(async () => {
      await deleteFight(f.id, f.eventId);
    });
  }

  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
      {/* Main row */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 20px" }}>
        {/* Result badge */}
        <div style={{
          width: 48, height: 48, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          background: f.result ? `${resultColor}22` : "var(--bg-elevated)",
          border: `2px solid ${f.result ? resultColor : "var(--border)"}`,
        }}>
          {f.result ? (
            <span className="font-display" style={{ fontSize: 22, color: resultColor }}>{f.result}</span>
          ) : (
            <span style={{ fontSize: 11, color: "var(--text-secondary)", textAlign: "center", lineHeight: 1.2 }}>TBD</span>
          )}
        </div>

        {/* Athlete info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{f.athleteNameMn}</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            vs <strong style={{ color: "var(--text-primary)" }}>{f.opponent}</strong>
            {f.weightClass && ` · ${f.weightClass}кг`}
            {f.athleteDisciplines && ` · ${f.athleteDisciplines.split(",")[0]}`}
          </div>
        </div>

        {/* Method + round */}
        {f.result && f.method && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: resultColor }}>{f.method}</div>
            {f.round && (
              <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                R{f.round}{f.timeInRound ? ` ${f.timeInRound}` : ""}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <button
            onClick={() => setEditing(!editing)}
            style={{ width: 34, height: 34, borderRadius: 8, background: editing ? "var(--accent)" : "var(--bg-elevated)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: editing ? "#fff" : "var(--text-secondary)" }}
          >
            {editing ? <X size={15} /> : <Pencil size={15} />}
          </button>
          <button
            onClick={handleDelete}
            disabled={isPending}
            style={{ width: 34, height: 34, borderRadius: 8, background: "var(--bg-elevated)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--danger)" }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Edit panel */}
      {editing && (
        <form onSubmit={handleUpdate} style={{ padding: "16px 20px", borderTop: "1px solid var(--border)", background: "var(--bg-elevated)", display: "flex", flexDirection: "column", gap: 14 }}>
          <input type="hidden" name="fightId" value={f.id} />
          <input type="hidden" name="eventId" value={f.eventId} />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Үр дүн</label>
              <select name="result" defaultValue={f.result ?? ""} style={selectStyle}>
                <option value="">— TBD —</option>
                {RESULTS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Арга</label>
              <select name="method" defaultValue={f.method ?? ""} style={selectStyle}>
                <option value="">—</option>
                {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Раунд</label>
              <input name="round" type="number" min="1" max="5" defaultValue={f.round ?? ""} placeholder="1" style={selectStyle} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Цаг (жишээ: 2:34)</label>
              <input name="timeInRound" defaultValue={f.timeInRound ?? ""} placeholder="2:34" style={selectStyle} />
            </div>
            <div>
              <label style={labelStyle}>Тэмдэглэл</label>
              <input name="notes" defaultValue={f.notes ?? ""} placeholder="Нэмэлт тэмдэглэл..." style={selectStyle} />
            </div>
          </div>

          {msg && <div style={{ fontSize: 13, color: "var(--danger)" }}>{msg}</div>}

          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" onClick={() => setEditing(false)} style={{ flex: 1, padding: "10px", background: "var(--border)", color: "var(--text-secondary)", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>
              Болих
            </button>
            <button type="submit" disabled={isPending} style={{ flex: 2, padding: "10px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Check size={14} />
              {isPending ? "Хадгалж байна..." : "Хадгалах"}
            </button>
          </div>
        </form>
      )}

      {/* Notes display */}
      {!editing && f.notes && (
        <div style={{ padding: "8px 20px 12px", fontSize: 12, color: "var(--text-secondary)", borderTop: "1px solid var(--border)" }}>
          {f.notes}
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: 11, color: "var(--text-secondary)", marginBottom: 4 };
const selectStyle: React.CSSProperties = { width: "100%", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", color: "var(--text-primary)", fontSize: 13, outline: "none" };
