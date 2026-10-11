"use server";
import { prisma as db } from "@/lib/db";
import { createDraft, postMovement, InventoryError } from "@/server/inventory/engine";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function processNewMovement(formData: FormData) {
  const type = formData.get("type") as "RECEIPT" | "ISSUE";
  const warehouseId = formData.get("warehouseId") as string;
  const dateStr = formData.get("date") as string;
  
  // Parse lines from hidden input (JSON)
  const linesData = formData.get("linesData") as string;
  if (!linesData || !warehouseId || !type) {
    throw new Error("Missing required data for movement");
  }

  const parsedLines = JSON.parse(linesData);
  if (!parsedLines.length) {
    throw new Error("Movement must have at least one line");
  }

  const lines = parsedLines.map((line: any) => ({
    productId: line.productId,
    qty: Number(line.qty),
    unitCost: line.unitCost ? Number(line.unitCost) : undefined,
    expiryDate: line.expiryDate ? new Date(line.expiryDate) : undefined,
  }));

  try {
    // 1. Create Draft
    const draft = await createDraft(db, {
      type,
      warehouseId,
      date: dateStr ? new Date(dateStr) : new Date(),
      lines,
    });

    // 2. Post Movement (Applies FIFO/FEFO)
    await postMovement(db, draft.id);

  } catch (error: any) {
    console.error("Movement processing failed:", error);
    // Real app: return structured error, for now we let it bubble or redirect with error
    redirect(`/movements/new?error=${encodeURIComponent(error.message || "Failed")}`);
  }

  revalidatePath("/movements");
  revalidatePath("/products");
  revalidatePath("/dashboard");
  redirect("/movements");
}
