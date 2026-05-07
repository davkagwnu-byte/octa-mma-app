"use server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function recordSale(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Нэвтрэх шаардлагатай" };

  const method = formData.get("method") as string;
  const total = parseFloat(formData.get("total") as string);
  const items: { productId: string; name: string; price: number; qty: number }[] = JSON.parse(formData.get("items") as string);

  await prisma.$transaction(async (tx) => {
    const sale = await tx.shopSale.create({
      data: { total, method, recordedBy: session.id, items: { create: items.map((i) => ({ productId: i.productId, name: i.name, price: i.price, quantity: i.qty })) } },
    });
    for (const item of items) {
      await tx.shopProduct.update({ where: { id: item.productId }, data: { stock: { decrement: item.qty } } });
    }
    return sale;
  });

  revalidatePath("/dashboard/shop");
  return { success: true };
}
