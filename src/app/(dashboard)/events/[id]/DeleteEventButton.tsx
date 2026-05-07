"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteEvent } from "../new/actions";
import { Trash2 } from "lucide-react";

export default function DeleteEventButton({ eventId }: { eventId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleDelete() {
    if (!confirm("Энэ тэмцээнийг устгах уу?\nБүх тэмцлийн бүртгэл мөн устна.")) return;
    startTransition(async () => {
      await deleteEvent(eventId);
      router.push("/events");
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "10px 18px",
        background: "transparent",
        color: "var(--danger)",
        border: "1px solid rgba(200,16,46,0.4)",
        borderRadius: 10,
        fontSize: 13,
        fontWeight: 600,
        cursor: isPending ? "not-allowed" : "pointer",
        opacity: isPending ? 0.6 : 1,
        transition: "background 0.15s",
      }}
      onMouseOver={(e) => (e.currentTarget.style.background = "rgba(200,16,46,0.08)")}
      onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <Trash2 size={15} />
      {isPending ? "Устгаж байна..." : "Тэмцээн устгах"}
    </button>
  );
}
