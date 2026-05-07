import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div className="font-display" style={{ fontSize: 72, lineHeight: 1, letterSpacing: "0.04em" }}>OCTA</div>
          <div style={{ fontSize: 11, color: "var(--text-secondary)", letterSpacing: "0.2em", marginTop: 4 }}>MARTIAL ARTS ACADEMY</div>
          <div style={{ width: 40, height: 2, background: "var(--accent)", margin: "16px auto 0" }} />
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
