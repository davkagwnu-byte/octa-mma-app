"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  QrCode,
  Trophy,
  DollarSign,
  ShoppingBag,
  BarChart2,
  LogOut,
  Swords,
} from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Хянах самбар", icon: LayoutDashboard },
  { href: "/payments", label: "Төлбөр", icon: CreditCard },
  { href: "/checkin", label: "Ирц бүртгэл", icon: QrCode },
  { href: "/athletes", label: "Тамирчид", icon: Users },
  { href: "/events", label: "Тэмцээнүүд", icon: Swords },
  { href: "/competitors", label: "Тэмцэгчид", icon: Trophy },
  { href: "/payroll", label: "Дасгалжуулагч", icon: DollarSign },
  { href: "/shop", label: "Дэлгүүр", icon: ShoppingBag },
  { href: "/reports", label: "Тайлан", icon: BarChart2 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 220,
        minHeight: "100vh",
        background: "#0d0d0d",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 40,
      }}
    >
      {/* Logo */}
      <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid var(--border)" }}>
        <div className="font-display" style={{ fontSize: 28, color: "var(--text-primary)", lineHeight: 1 }}>
          OCTA
        </div>
        <div style={{ fontSize: 10, color: "var(--text-secondary)", letterSpacing: "0.15em", marginTop: 2 }}>
          MARTIAL ARTS ACADEMY
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 24px",
                color: active ? "var(--text-primary)" : "var(--text-secondary)",
                background: active ? "var(--bg-elevated)" : "transparent",
                borderLeft: active ? "2px solid var(--accent)" : "2px solid transparent",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                transition: "all 0.15s ease",
              }}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div style={{ padding: "12px 0", borderTop: "1px solid var(--border)" }}>
        <form action="/api/logout" method="POST">
          <button
            type="submit"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "11px 24px",
              color: "var(--text-secondary)",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: 14,
              width: "100%",
              transition: "color 0.15s",
            }}
          >
            <LogOut size={18} />
            Гарах
          </button>
        </form>
      </div>
    </aside>
  );
}
