"use server";
import { prisma as db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPurchaseOrder(formData: FormData) {
  const supplierId = formData.get("supplierId") as string;
  const warehouseId = formData.get("warehouseId") as string;
  
  const linesData = formData.get("linesData") as string;
  if (!supplierId || !warehouseId || !linesData) {
    throw new Error("Missing required data");
  }

  const parsedLines = JSON.parse(linesData);
  if (!parsedLines.length) {
    throw new Error("Order must have at least one line");
  }

  let total = 0;
  const lines = parsedLines.map((line: any) => {
    const qtyOrdered = Number(line.qty);
    const unitCost = Number(line.unitCost);
    total += qtyOrdered * unitCost;
    return {
      productId: line.productId,
      qtyOrdered,
      unitCost,
    };
  });

  const count = await db.purchaseOrder.count();
  const number = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

  const po = await db.purchaseOrder.create({
    data: {
      number,
      supplierId,
      warehouseId,
      total,
      status: "DRAFT",
      lines: {
        create: lines
      }
    }
  });

  const { getSession } = await import("@/lib/auth");
  const { logAudit } = await import("@/lib/audit");
  const session = await getSession();
  if (session?.userId) {
    await logAudit(session.userId, "CREATE", "PurchaseOrder", po.id, { number: po.number });
  }

  revalidatePath("/purchases");
  redirect("/purchases");
}

export async function receivePurchaseOrder(formData: FormData) {
  const purchaseOrderId = formData.get("purchaseOrderId") as string;
  const supplierId = formData.get("supplierId") as string;
  const warehouseId = formData.get("warehouseId") as string;
  const receiveDataStr = formData.get("receiveData") as string;

  if (!purchaseOrderId || !supplierId || !warehouseId || !receiveDataStr) {
    throw new Error("Missing required data");
  }

  const receiveData = JSON.parse(receiveDataStr);
  const linesToReceive = receiveData.filter((line: any) => Number(line.qtyReceived) > 0);

  if (linesToReceive.length === 0) {
    throw new Error("No quantities to receive");
  }

  const lines = linesToReceive.map((line: any) => ({
    productId: line.productId,
    qty: Number(line.qtyReceived),
    unitCost: Number(line.unitCost),
    batchNo: line.batchNo || null,
    expiryDate: line.expiryDate ? new Date(line.expiryDate) : null,
    poLineId: line.poLineId,
  }));

  try {
    const { createDraft, postMovement } = await import("@/server/inventory/engine");
    
    // 1. Create Receipt Draft
    const draft = await createDraft(db, {
      type: "RECEIPT",
      warehouseId,
      supplierId,
      purchaseOrderId,
      date: new Date(),
      lines,
    });

    // 2. Post Movement (this increments PO lines and updates PO status)
    await postMovement(db, draft.id);

    const { getSession } = await import("@/lib/auth");
    const { logAudit } = await import("@/lib/audit");
    const session = await getSession();
    if (session?.userId) {
      await logAudit(session.userId, "RECEIVE", "PurchaseOrder", purchaseOrderId, { draftId: draft.id });
    }

  } catch (error: any) {
    console.error("Receiving failed:", error);
    redirect(`/purchases/${purchaseOrderId}?error=${encodeURIComponent(error.message || "Failed")}`);
  }

  revalidatePath(`/purchases/${purchaseOrderId}`);
  revalidatePath("/purchases");
  revalidatePath("/movements");
  revalidatePath("/dashboard");
  redirect(`/purchases/${purchaseOrderId}`);
}
