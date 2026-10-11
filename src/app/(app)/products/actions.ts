"use server";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createProduct(formData: FormData) {
  const name = formData.get("name") as string;
  const sku = formData.get("sku") as string;
  const unitId = formData.get("unitId") as string;
  const trackExpiry = formData.get("trackExpiry") === "on";

  if (!name || !sku || !unitId) {
    throw new Error("Missing required fields");
  }

  await prisma.product.create({
    data: {
      name,
      sku,
      unitId,
      trackExpiry,
    }
  });

  revalidatePath("/products");
  redirect("/products");
}

import Papa from "papaparse";

export async function importProductsFromCSV(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file uploaded");

  const text = await file.text();
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  
  if (parsed.errors.length > 0) {
    throw new Error("Invalid CSV format");
  }

  // Ensure there's a default unit
  let defaultUnit = await prisma.unit.findFirst();
  if (!defaultUnit) {
    defaultUnit = await prisma.unit.create({
      data: { name: "قطعة", symbol: "قطعة", allowsDecimal: false }
    });
  }

  const productsToCreate = parsed.data.map((row: any) => ({
    name: row["الاسم"] || row["name"] || "بدون اسم",
    sku: row["الباركود"] || row["sku"] || `SKU-${Math.floor(Math.random()*1000000)}`,
    unitId: defaultUnit!.id,
    salePrice: Number(row["السعر"] || row["price"] || 0),
    trackExpiry: row["تتبع الصلاحية"] === "نعم" || row["trackExpiry"] === "true",
  }));

  await prisma.product.createMany({
    data: productsToCreate,
    skipDuplicates: true, // Ignored existing SKUs
  });

  revalidatePath("/products");
  revalidatePath("/dashboard");
}
