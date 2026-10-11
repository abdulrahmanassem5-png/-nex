"use server";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createSupplier(formData: FormData) {
  const name = formData.get("name") as string;
  const code = formData.get("code") as string;
  const phone = formData.get("phone") as string;
  const email = formData.get("email") as string;

  if (!name || !code) {
    throw new Error("Missing required fields");
  }

  await prisma.supplier.create({
    data: { name, code, phone, email }
  });

  revalidatePath("/suppliers");
  redirect("/suppliers");
}
