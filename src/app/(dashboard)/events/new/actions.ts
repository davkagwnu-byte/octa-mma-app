"use server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createEvent(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const name = formData.get("name") as string;
  const dateStr = formData.get("date") as string;
  const timeStr = (formData.get("time") as string) || "00:00";
  const location = (formData.get("location") as string) || null;
  const description = (formData.get("description") as string) || null;

  const date = new Date(`${dateStr}T${timeStr}:00`);

  const event = await prisma.event.create({
    data: { name, date, location, description },
  });

  revalidatePath("/events");
  redirect(`/events/${event.id}`);
}

export async function addFight(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Нэвтрэх шаардлагатай" };

  const eventId = formData.get("eventId") as string;
  const athleteId = formData.get("athleteId") as string;
  const opponent = formData.get("opponent") as string;
  const weightClass = formData.get("weightClass") ? parseFloat(formData.get("weightClass") as string) : null;
  const result = (formData.get("result") as string) || null;
  const method = (formData.get("method") as string) || null;
  const round = formData.get("round") ? parseInt(formData.get("round") as string) : null;
  const timeInRound = (formData.get("timeInRound") as string) || null;
  const notes = (formData.get("notes") as string) || null;

  if (!eventId || !athleteId || !opponent) return { error: "Заавал талбаруудыг бөглөнө үү" };

  await prisma.eventFight.create({
    data: { eventId, athleteId, opponent, weightClass, result, method, round, timeInRound, notes },
  });

  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

export async function updateFightResult(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Нэвтрэх шаардлагатай" };

  const fightId = formData.get("fightId") as string;
  const eventId = formData.get("eventId") as string;
  const result = (formData.get("result") as string) || null;
  const method = (formData.get("method") as string) || null;
  const round = formData.get("round") ? parseInt(formData.get("round") as string) : null;
  const timeInRound = (formData.get("timeInRound") as string) || null;
  const notes = (formData.get("notes") as string) || null;

  await prisma.eventFight.update({
    where: { id: fightId },
    data: { result, method, round, timeInRound, notes },
  });

  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

export async function deleteFight(fightId: string, eventId: string) {
  const session = await getSession();
  if (!session) return { error: "Нэвтрэх шаардлагатай" };

  await prisma.eventFight.delete({ where: { id: fightId } });
  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

export async function deleteEvent(eventId: string) {
  const session = await getSession();
  if (!session) return { error: "Нэвтрэх шаардлагатай" };

  await prisma.event.delete({ where: { id: eventId } });
  revalidatePath("/events");
  redirect("/events");
}
