"use server";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function generateApiKey() {
  let user = await prisma.user.findFirst();
  
  if (!user) {
    user = await prisma.user.create({
      data: {
        name: "مدير النظام",
        email: "admin@makhzany.local",
        passwordHash: "$2b$10$dummyHash", // Dummy hash since auth is static
        role: "ADMIN"
      }
    });
  }

  const newKey = "ak_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  
  await prisma.user.update({
    where: { id: user.id },
    data: { apiKey: newKey }
  });

  revalidatePath("/settings");
  return newKey;
}
