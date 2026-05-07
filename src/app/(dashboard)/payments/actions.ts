"use server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function recordPayment(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Нэвтрэх шаардлагатай" };

  const athleteId = formData.get("athleteId") as string;
  const amount = parseFloat(formData.get("amount") as string);
  const date = new Date(formData.get("date") as string);
  const method = formData.get("method") as string;
  const reference = formData.get("reference") as string;
  const notes = formData.get("notes") as string;
  const planId = formData.get("planId") as string;

  if (!athleteId || !amount || !method) return { error: "Заавал талбаруудыг бөглөнө үү" };

  await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: { athleteId, amount, date, method, reference: reference || null, notes: notes || null, recordedBy: session.id },
    });

    const existing = await tx.subscription.findUnique({ where: { athleteId } });
    const now = new Date();
    const baseDate = existing && new Date(existing.endDate) > now ? new Date(existing.endDate) : now;
    const newEndDate = new Date(baseDate);
    newEndDate.setMonth(newEndDate.getMonth() + 1);

    if (existing) {
      await tx.subscription.update({
        where: { athleteId },
        data: { endDate: newEndDate, status: "ACTIVE", ...(planId ? { planId } : {}) },
      });
    } else if (planId) {
      await tx.subscription.create({
        data: { athleteId, planId, startDate: now, endDate: newEndDate, status: "ACTIVE" },
      });
    }

    await tx.athlete.update({ where: { id: athleteId }, data: { status: "ACTIVE" } });
  });

  revalidatePath("/dashboard/payments");
  revalidatePath("/dashboard");
  return { success: true };
}
