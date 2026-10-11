"use server";
import { prisma as db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createDraft, postMovement } from "@/server/inventory/engine";
import { Prisma } from "@prisma/client";

export async function createSalesInvoice(formData: FormData) {
  const customerId = formData.get("customerId") as string;
  const warehouseId = formData.get("warehouseId") as string;
  const discountStr = formData.get("discount") as string;
  
  const linesData = formData.get("linesData") as string;
  if (!customerId || !warehouseId || !linesData) {
    throw new Error("Missing required data");
  }

  const parsedLines = JSON.parse(linesData);
  if (!parsedLines.length) {
    throw new Error("Invoice must have at least one line");
  }

  let totalAmount = new Prisma.Decimal(0);
  const lines = parsedLines.map((line: any) => {
    const qty = new Prisma.Decimal(line.qty || 0);
    const unitPrice = new Prisma.Decimal(line.unitPrice || 0);
    const total = qty.times(unitPrice);
    totalAmount = totalAmount.plus(total);
    return {
      productId: line.productId,
      qty,
      unitPrice,
      total,
    };
  });

  const discount = new Prisma.Decimal(discountStr || 0);
  const netAmount = totalAmount.minus(discount);

  const count = await db.salesInvoice.count();
  const number = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

  try {
    // We will do this in a single transaction if possible, but since engine.ts uses 
    // its own transactions, we'll create the invoice first, then create the movement.
    
    // 1. Create the SALES_ISSUE draft movement
    const draft = await createDraft(db, {
      type: "SALES_ISSUE",
      warehouseId,
      date: new Date(),
      reference: number,
      lines: lines.map((l: any) => ({
        productId: l.productId,
        qty: l.qty,
      }))
    });

    // 2. Post the movement to deduct stock (FIFO/FEFO)
    await postMovement(db, draft.id);

    // 3. Create the Invoice (linked to movement)
    await db.salesInvoice.create({
      data: {
        number,
        customerId,
        warehouseId,
        totalAmount,
        discount,
        netAmount,
        status: "POSTED",
        movementId: draft.id,
        lines: {
          create: lines
        }
      }
    });

    const { getSession } = await import("@/lib/auth");
    const { logAudit } = await import("@/lib/audit");
    const session = await getSession();
    if (session?.userId) {
      await logAudit(session.userId, "CREATE", "SalesInvoice", number, { linesCount: lines.length, totalAmount });
    }

  } catch (error: any) {
    console.error("Sales processing failed:", error);
    redirect(`/sales/new?error=${encodeURIComponent(error.message || "Failed to process sale")}`);
  }

  revalidatePath("/sales");
  revalidatePath("/movements");
  revalidatePath("/dashboard");
  redirect("/sales");
}

export async function returnPartialSalesInvoice(formData: FormData) {
  const invoiceId = formData.get("invoiceId") as string;
  const returnDataStr = formData.get("returnData") as string;

  if (!invoiceId || !returnDataStr) {
    throw new Error("Missing required data");
  }

  const returnData = JSON.parse(returnDataStr);
  const linesToReturn = returnData.filter((line: any) => Number(line.qtyToReturn) > 0);

  if (linesToReturn.length === 0) {
    throw new Error("No quantities to return");
  }

  const invoice = await db.salesInvoice.findUnique({
    where: { id: invoiceId },
    include: { lines: true }
  });

  if (!invoice || (invoice.status !== "POSTED" && invoice.status !== "PARTIAL_RETURN")) {
    throw new Error("Invoice cannot be returned");
  }

  try {
    const { createDraft, postMovement } = await import("@/server/inventory/engine");

    const draftLines = linesToReturn.map((line: any) => ({
      productId: line.productId,
      qty: Number(line.qtyToReturn),
    }));

    // 1. Create SALES_RETURN movement
    const draft = await createDraft(db, {
      type: "SALES_RETURN",
      warehouseId: invoice.warehouseId,
      date: new Date(),
      reference: `RET-${invoice.number}-${Date.now().toString().slice(-4)}`,
      lines: draftLines,
    });

    // 2. Post the movement to return stock
    await postMovement(db, draft.id);

    // 3. Update invoice and lines
    await db.$transaction(async (tx) => {
      let returnedValue = 0;

      for (const retLine of linesToReturn) {
        const qtyToRet = Number(retLine.qtyToReturn);
        const originalLine = invoice.lines.find(l => l.id === retLine.lineId);
        if (originalLine) {
          const newQtyReturned = Number(originalLine.qtyReturned) + qtyToRet;
          returnedValue += qtyToRet * Number(originalLine.unitPrice);
          
          await tx.salesInvoiceLine.update({
            where: { id: retLine.lineId },
            data: { qtyReturned: newQtyReturned }
          });
        }
      }

      // Check if completely returned or partial
      const updatedLines = await tx.salesInvoiceLine.findMany({ where: { invoiceId } });
      const isCompletelyReturned = updatedLines.every(l => Number(l.qty) === Number(l.qtyReturned));

      // Re-calculate the invoice net
      const oldTotal = Number(invoice.totalAmount);
      const newTotal = oldTotal - returnedValue;
      const discountRatio = oldTotal > 0 ? Number(invoice.discount) / oldTotal : 0;
      const newDiscount = newTotal * discountRatio;
      const newNet = newTotal - newDiscount;

      await tx.salesInvoice.update({
        where: { id: invoiceId },
        data: {
          status: isCompletelyReturned ? "RETURNED" : "POSTED",
          totalAmount: newTotal,
          discount: newDiscount,
          netAmount: newNet,
        }
      });
    });

    const { getSession } = await import("@/lib/auth");
    const { logAudit } = await import("@/lib/audit");
    const session = await getSession();
    if (session?.userId) {
      await logAudit(session.userId, "RETURN", "SalesInvoice", invoice.number, { linesReturnedCount: linesToReturn.length });
    }

  } catch (error: any) {
    console.error("Partial Sales return failed:", error);
    redirect(`/sales/${invoiceId}?error=${encodeURIComponent(error.message || "Failed")}`);
  }

  revalidatePath(`/sales/${invoiceId}`);
  revalidatePath("/sales");
  revalidatePath("/movements");
  revalidatePath("/dashboard");
  redirect(`/sales/${invoiceId}`);
}
