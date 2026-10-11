"use server";

import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function createUser(formData: FormData) {
  const session = await getSession();
  
  if (!session || session.role !== "ADMIN") {
    throw new Error("غير مصرح لك بالقيام بهذه العملية");
  }

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as any;

  if (!name || !email || !password || !role) {
    throw new Error("جميع الحقول مطلوبة");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
      mustChangePassword: true,
      isActive: true,
    }
  });

  redirect("/settings/users");
}
