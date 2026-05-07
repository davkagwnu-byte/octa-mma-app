import { createEvent } from "./actions";

export default function NewEventPage() {
  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h1 className="font-display" style={{ fontSize: 48, marginBottom: 8 }}>ТЭМЦЭЭН НЭМЭХ</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: 32, fontSize: 14 }}>
        Өнгөрсөн болон ирэх тэмцээнүүдийг бүртгэж болно
      </p>

      <form action={createEvent} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 18 }}>

          <div>
            <label style={labelStyle}>Тэмцээний нэр *</label>
            <input
              name="name"
              required
              placeholder="жишээ: UB Combat Night 12"
              style={inputStyle}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <label style={labelStyle}>Огноо *</label>
              <input name="date" type="date" required style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Цаг</label>
              <input name="time" type="time" placeholder="18:00" style={inputStyle} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Газар / Venue</label>
            <input
              name="location"
              placeholder="жишээ: Мянганы өргөө, Улаанбаатар"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Тайлбар</label>
            <textarea
              name="description"
              rows={3}
              placeholder="Тэмцээний тухай дэлгэрэнгүй мэдээлэл..."
              style={{ ...inputStyle, resize: "vertical" as const }}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <a
            href="/events"
            style={{ flex: 1, padding: "14px", background: "var(--bg-elevated)", color: "var(--text-secondary)", borderRadius: 10, textDecoration: "none", textAlign: "center", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            Болих
          </a>
          <button
            type="submit"
            style={{ flex: 2, padding: "14px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer" }}
          >
            Тэмцээн үүсгэх →
          </button>
        </div>
      </form>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  color: "var(--text-secondary)",
  marginBottom: 6,
  letterSpacing: "0.05em",
};
const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--bg-elevated)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  padding: "11px 14px",
  color: "var(--text-primary)",
  fontSize: 14,
  outline: "none",
};
