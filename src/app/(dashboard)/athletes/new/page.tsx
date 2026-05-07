import { createAthlete } from "./actions";
import { generateMemberId } from "@/lib/utils";

export default function NewAthletePage() {
  const memberId = generateMemberId();
  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <h1 className="font-display" style={{ fontSize: 48, marginBottom: 8 }}>ШИНЭ ТАМИРЧИН</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: 32 }}>Шинэ тамирчны мэдээлэл бүртгэх</p>

      <form action={createAthlete} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <input type="hidden" name="memberId" value={memberId} />

        <Section title="Үндсэн мэдээлэл">
          <Row>
            <Field label="Монгол нэр *" name="nameMn" required placeholder="Бат-Эрдэнэ" />
            <Field label="Латин нэр" name="nameLatin" placeholder="Bat-Erdene" />
          </Row>
          <Row>
            <Field label="Утасны дугаар *" name="phone" required type="tel" placeholder="99001234" />
            <Field label="Имэйл" name="email" type="email" placeholder="bat@example.com" />
          </Row>
          <Row>
            <Field label="Регистрийн дугаар" name="registerNumber" placeholder="ФА12345678" />
            <Field label="Төрсөн огноо" name="dateOfBirth" type="date" />
          </Row>
          <Row>
            <SelectField label="Хүйс" name="gender" options={[["", "—"], ["MALE", "Эрэгтэй"], ["FEMALE", "Эмэгтэй"]]} />
            <Field label="Цусны бүлэг" name="bloodType" placeholder="O+" />
          </Row>
        </Section>

        <Section title="Хаяг">
          <Row>
            <Field label="Дүүрэг" name="district" placeholder="Сүхбаатар дүүрэг" />
            <Field label="Хороо" name="khoroo" placeholder="7-р хороо" />
          </Row>
        </Section>

        <Section title="Яаралтай холбоо барих">
          <Row>
            <Field label="Нэр" name="emergencyName" placeholder="Нэр" />
            <Field label="Холбоо" name="emergencyRel" placeholder="Эцэг / Эх / ..." />
          </Row>
          <Field label="Утас" name="emergencyPhone" placeholder="99001234" />
        </Section>

        <Section title="Биеийн үзүүлэлт">
          <Row>
            <Field label="Өндөр (см)" name="height" type="number" placeholder="175" />
            <Field label="Жин (кг)" name="weight" type="number" placeholder="70" />
          </Row>
          <div>
            <label style={labelStyle}>Эрүүл мэндийн тэмдэглэл</label>
            <textarea name="medicalNotes" rows={2} placeholder="Гэмтэл, өвчин, харшил..." style={{ ...inputStyle, resize: "vertical" }} />
          </div>
        </Section>

        <Section title="Дасгалын мэдээлэл">
          <SelectField label="Туршлага" name="experience" options={[["BEGINNER", "Анхан шат"], ["INTERMEDIATE", "Дунд шат"], ["ADVANCED", "Ахисан шат"], ["COMPETITOR", "Тэмцэгч"]]} />
          <div>
            <label style={labelStyle}>Хичээллэх чиглэл</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
              {["MMA", "BJJ", "Muay Thai", "Boxing", "Wrestling", "Kids"].map((d) => (
                <label key={d} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <input type="checkbox" name="disciplines" value={d} style={{ accentColor: "var(--accent)" }} />
                  <span style={{ fontSize: 14 }}>{d}</span>
                </label>
              ))}
            </div>
          </div>
        </Section>

        <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
          <a href="/athletes" style={{ flex: 1, padding: "14px", background: "var(--bg-elevated)", color: "var(--text-secondary)", borderRadius: 10, textDecoration: "none", textAlign: "center", fontSize: 14 }}>
            Болих
          </a>
          <button type="submit" style={{ flex: 2, padding: "14px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
            Бүртгэх
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--bg-card)", borderRadius: 16, padding: 24, border: "1px solid var(--border)" }}>
      <div className="font-display" style={{ fontSize: 18, marginBottom: 20, color: "var(--text-secondary)" }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>{children}</div>
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>{children}</div>;
}

function Field({ label, name, required, type = "text", placeholder }: { label: string; name: string; required?: boolean; type?: string; placeholder?: string }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input name={name} type={type} required={required} placeholder={placeholder} style={inputStyle} />
    </div>
  );
}

function SelectField({ label, name, options }: { label: string; name: string; options: [string, string][] }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <select name={name} style={inputStyle}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: 12, color: "var(--text-secondary)", marginBottom: 6, letterSpacing: "0.05em" };
const inputStyle: React.CSSProperties = { width: "100%", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 8, padding: "11px 14px", color: "var(--text-primary)", fontSize: 14, outline: "none" };
