"use server";
import { prisma as db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createCustomer(formData: FormData) {
  const name = formData.get("name") as string;
  const code = formData.get("code") as string;
  const phone = formData.get("phone") as string;
  const email = formData.get("email") as string;

  if (!name || !code) {
    throw new Error("Missing required fields");
  }

  await db.customer.create({
    data: { name, code, phone, email }
  });

  revalidatePath("/customers");
  redirect("/customers");
}
