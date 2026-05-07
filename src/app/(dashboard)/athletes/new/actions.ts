"use server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createAthlete(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const disciplines = formData.getAll("disciplines").join(",");

  await prisma.athlete.create({
    data: {
      memberId: formData.get("memberId") as string,
      nameMn: formData.get("nameMn") as string,
      nameLatin: (formData.get("nameLatin") as string) || null,
      registerNumber: (formData.get("registerNumber") as string) || null,
      dateOfBirth: formData.get("dateOfBirth") ? new Date(formData.get("dateOfBirth") as string) : null,
      gender: (formData.get("gender") as string) || null,
      phone: formData.get("phone") as string,
      email: (formData.get("email") as string) || null,
      district: (formData.get("district") as string) || null,
      khoroo: (formData.get("khoroo") as string) || null,
      emergencyName: (formData.get("emergencyName") as string) || null,
      emergencyPhone: (formData.get("emergencyPhone") as string) || null,
      emergencyRel: (formData.get("emergencyRel") as string) || null,
      height: formData.get("height") ? parseFloat(formData.get("height") as string) : null,
      weight: formData.get("weight") ? parseFloat(formData.get("weight") as string) : null,
      bloodType: (formData.get("bloodType") as string) || null,
      medicalNotes: (formData.get("medicalNotes") as string) || null,
      experience: (formData.get("experience") as string) || null,
      disciplines: disciplines || null,
      status: "ACTIVE",
    },
  });

  revalidatePath("/athletes");
  redirect("/athletes");
}
