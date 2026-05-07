"use server";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

export async function getSession() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user;
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { error: "Имэйл эсвэл нууц үг буруу байна" };
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return { error: "Имэйл эсвэл нууц үг буруу байна" };
  const cookieStore = await cookies();
  cookieStore.set("userId", user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
  return { success: true, user };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("userId");
}
