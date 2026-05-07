"use client";
import { useState, useTransition } from "react";
import { recordPayment } from "./actions";

type Plan = { id: string; name: string };

export default function PaymentActions({
  athleteId,
  athleteName,
  currentPlanId,
  plans,
}: {
  athleteId: string;
  athleteName: string;
  currentPlanId: string;
  plans: Plan[];
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await recordPayment(data);
      if (res?.error) {
        setMsg(res.error);
      } else {
        setMsg("Амжилттай бүртгэгдлээ!");
        setTimeout(() => {
          setOpen(false);
          setMsg("");
        }, 1200);
      }
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          padding: "8px 18px",
          background: "var(--accent)",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          flexShrink: 0,
          whiteSpace: "nowrap",
        }}
      >
        Төлбөр бүртгэх
      </button>

      {open && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }}
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div style={{ width: 460, background: "var(--bg-card)", height: "100%", overflowY: "auto", padding: 32, borderLeft: "1px solid var(--border)" }}>
            <div className="font-display" style={{ fontSize: 28, marginBottom: 4 }}>ТӨЛБӨР БҮРТГЭХ</div>
            <div style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 28 }}>{athleteName}</div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <input type="hidden" name="athleteId" value={athleteId} />

              <div>
                <label style={labelStyle}>Дүн (₮) *</label>
                <input
                  name="amount"
                  type="number"
                  required
                  min="1"
                  placeholder="150000"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Огноо</label>
                <input
                  name="date"
                  type="date"
                  defaultValue={new Date().toISOString().split("T")[0]}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Төлбөрийн хэлбэр</label>
                <select name="method" style={inputStyle}>
                  <option value="CASH">Бэлэн мөнгө</option>
                  <option value="QPAY">QPay</option>
                  <option value="BANK_TRANSFER">Банк шилжүүлэг</option>
                  <option value="KHAN_BANK">Хаан банк</option>
                  <option value="OTHER">Бусад</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Гүйлгээний дугаар (заавал биш)</label>
                <input name="reference" type="text" placeholder="Банкны лавлах дугаар..." style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>Тэмдэглэл (заавал биш)</label>
                <textarea name="notes" rows={2} placeholder="Нэмэлт тэмдэглэл..." style={{ ...inputStyle, resize: "vertical" as const }} />
              </div>

              <div>
                <label style={labelStyle}>Төлөвлөгөө</label>
                <select name="planId" defaultValue={currentPlanId} style={inputStyle}>
                  <option value="">— Сонгох —</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {msg && (
                <div style={{
                  padding: "10px 16px",
                  background: msg.includes("Амжилт") ? "rgba(0,200,83,0.1)" : "rgba(200,16,46,0.1)",
                  border: `1px solid ${msg.includes("Амжилт") ? "var(--success)" : "var(--danger)"}`,
                  borderRadius: 8,
                  fontSize: 13,
                  color: msg.includes("Амжилт") ? "var(--success)" : "var(--danger)",
                }}>
                  {msg}
                </div>
              )}

              <div style={{ display: "flex", gap: 12 }}>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  style={{ flex: 1, padding: "14px", background: "var(--bg-elevated)", color: "var(--text-secondary)", border: "none", borderRadius: 10, fontSize: 14, cursor: "pointer" }}
                >
                  Болих
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  style={{ flex: 2, padding: "14px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: isPending ? "not-allowed" : "pointer", opacity: isPending ? 0.7 : 1 }}
                >
                  {isPending ? "Хадгалж байна..." : "Хадгалах"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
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
