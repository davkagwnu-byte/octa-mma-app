"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/auth";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;
    startTransition(async () => {
      const res = await login(email, password);
      if (res?.error) setError(res.error);
      else router.push("/dashboard");
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <label style={labelStyle}>Имэйл</label>
        <input name="email" type="email" required autoComplete="email" style={inputStyle} placeholder="admin@octamma.mn" />
      </div>
      <div>
        <label style={labelStyle}>Нууц үг</label>
        <input name="password" type="password" required autoComplete="current-password" style={inputStyle} placeholder="••••••••" />
      </div>
      {error && (
        <div style={{ padding: "10px 16px", background: "rgba(200,16,46,0.1)", border: "1px solid var(--danger)", borderRadius: 8, fontSize: 13, color: "var(--danger)" }}>
          {error}
        </div>
      )}
      <button type="submit" disabled={isPending} style={{ padding: "16px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 10, fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 8 }}>
        {isPending ? "Нэвтэрч байна..." : "Нэвтрэх"}
      </button>
    </form>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: 12, color: "var(--text-secondary)", marginBottom: 6, letterSpacing: "0.05em" };
const inputStyle: React.CSSProperties = { width: "100%", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, padding: "13px 16px", color: "var(--text-primary)", fontSize: 15, outline: "none" };
