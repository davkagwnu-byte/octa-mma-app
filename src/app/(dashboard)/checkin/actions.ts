"use server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function searchAthletes(query: string) {
  return prisma.athlete.findMany({
    where: {
      nameMn: { contains: query },
      status: { not: "PENDING" },
    },
    include: { subscription: { include: { plan: true } } },
    take: 6,
  });
}

export async function checkInAthlete(athleteId: string) {
  const session = await getSession();
  const sub = await prisma.subscription.findUnique({ where: { athleteId } });
  const now = new Date();
  const flagged = !sub || new Date(sub.endDate) < now;

  await prisma.checkIn.create({
    data: {
      athleteId,
      checkedAt: now,
      method: "SEARCH",
      recordedBy: session?.id ?? null,
      flagged,
      flagReason: flagged ? "Захиалга дууссан эсвэл байхгүй" : null,
    },
  });
}
