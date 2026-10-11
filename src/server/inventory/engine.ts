/**
 * مخزني — Inventory engine (FIFO / FEFO cost layers)
 *
 * Every posting runs inside a single interactive transaction so stock,
 * cost layers and the ledger can never drift apart. Functions take the
 * Prisma client as an argument, which keeps them testable outside Next.js.
 */
import { Prisma, type PrismaClient, type MovementType } from "@/generated/prisma/client";

export type Tx = Prisma.TransactionClient;
export type Db = PrismaClient;
export type Num = Prisma.Decimal | number | string;

export const D = (v: Num | null | undefined) => new Prisma.Decimal(v ?? 0);
const ZERO = D(0);

/* ------------------------------------------------------------------ */
/* Errors                                                              */
/* ------------------------------------------------------------------ */

export type InventoryErrorCode =
  | "INSUFFICIENT_STOCK"
  | "NOT_DRAFT"
  | "EMPTY_DOCUMENT"
  | "INVALID_QTY"
  | "INVALID_COST"
  | "SAME_WAREHOUSE"
  | "MISSING_TARGET"
  | "NOT_FOUND"
  | "OVER_RECEIPT";

export class InventoryError extends Error {
  constructor(
    public code: InventoryErrorCode,
    public params: Record<string, string | number> = {},
  ) {
    super(`${code} ${JSON.stringify(params)}`);
    this.name = "InventoryError";
  }
}

/* ------------------------------------------------------------------ */
/* Document numbering                                                  */
/* ------------------------------------------------------------------ */

export const MOVEMENT_PREFIX: Record<MovementType, string> = {
  RECEIPT: "IN",
  ISSUE: "OUT",
  TRANSFER: "TRF",
  ADJUSTMENT: "ADJ",
  SALES_ISSUE: "SOUT",
  SALES_RETURN: "SRET",
};

export async function nextNumber(tx: Tx, prefix: string, date = new Date()) {
  const key = `${prefix}-${date.getFullYear()}`;
  const seq = await tx.sequence.upsert({
    where: { key },
    create: { key, value: 1 },
    update: { value: { increment: 1 } },
  });
  return `${key}-${String(seq.value).padStart(5, "0")}`;
}

/* ------------------------------------------------------------------ */
/* Stock helpers                                                       */
/* ------------------------------------------------------------------ */

export async function getOnHand(tx: Tx, productId: string, warehouseId: string) {
  const agg = await tx.batch.aggregate({
    where: { productId, warehouseId, qtyRemaining: { gt: 0 } },
    _sum: { qtyRemaining: true },
  });
  return D(agg._sum.qtyRemaining);
}

type Take = {
  batchId: string;
  qty: Prisma.Decimal;
  unitCost: Prisma.Decimal;
  batchNo: string | null;
  expiryDate: Date | null;
  receivedAt: Date;
};

/**
 * Consume `qty` from a product's cost layers in a warehouse.
 * FEFO (earliest expiry first) for expiry-tracked products, FIFO otherwise.
 * Throws INSUFFICIENT_STOCK without touching anything if stock is short.
 */
export async function consumeLayers(
  tx: Tx,
  args: { productId: string; productName: string; warehouseId: string; qty: Prisma.Decimal; trackExpiry: boolean },
): Promise<Take[]> {
  const batches = await tx.batch.findMany({
    where: { productId: args.productId, warehouseId: args.warehouseId, qtyRemaining: { gt: 0 } },
    orderBy: args.trackExpiry
      ? [{ expiryDate: { sort: "asc", nulls: "last" } }, { receivedAt: "asc" }, { createdAt: "asc" }]
      : [{ receivedAt: "asc" }, { createdAt: "asc" }],
  });

  const available = batches.reduce((s, b) => s.plus(b.qtyRemaining), ZERO);
  if (available.lt(args.qty)) {
    throw new InventoryError("INSUFFICIENT_STOCK", {
      product: args.productName,
      available: available.toString(),
      requested: args.qty.toString(),
    });
  }

  let remaining = args.qty;
  const takes: Take[] = [];
  for (const b of batches) {
    if (remaining.lte(0)) break;
    const take = Prisma.Decimal.min(b.qtyRemaining, remaining);
    await tx.batch.update({
      where: { id: b.id },
      data: { qtyRemaining: D(b.qtyRemaining).minus(take) },
    });
    takes.push({
      batchId: b.id,
      qty: take,
      unitCost: D(b.unitCost),
      batchNo: b.batchNo,
      expiryDate: b.expiryDate,
      receivedAt: b.receivedAt,
    });
    remaining = remaining.minus(take);
  }
  return takes;
}

/* ------------------------------------------------------------------ */
/* Posting                                                             */
/* ------------------------------------------------------------------ */

export async function postMovement(db: Db, movementId: string) {
  return db.$transaction((tx) => postMovementTx(tx, movementId), { timeout: 60_000 });
}

export async function postMovementTx(tx: Tx, movementId: string) {
  const mv = await tx.stockMovement.findUnique({
    where: { id: movementId },
    include: { lines: { include: { product: true } } },
  });
  if (!mv) throw new InventoryError("NOT_FOUND");
  if (mv.status !== "DRAFT") throw new InventoryError("NOT_DRAFT", { number: mv.number });
  if (mv.lines.length === 0) throw new InventoryError("EMPTY_DOCUMENT", { number: mv.number });

  let docValue = ZERO;
  const ledgerBase = { movementId: mv.id, type: mv.type, date: mv.date };

  for (const line of mv.lines) {
    const p = line.product;
    const qty = D(line.qty);

    switch (mv.type) {
      /* ---------------- RECEIPT & SALES_RETURN ---------------- */
      case "RECEIPT":
      case "SALES_RETURN": {
        if (qty.lte(0)) throw new InventoryError("INVALID_QTY", { product: p.name });
        const cost = D(line.unitCost);
        if (cost.lt(0)) throw new InventoryError("INVALID_COST", { product: p.name });
        const batch = await tx.batch.create({
          data: {
            productId: p.id,
            warehouseId: mv.warehouseId,
            batchNo: line.batchNo,
            expiryDate: line.expiryDate,
            unitCost: cost,
            qtyReceived: qty,
            qtyRemaining: qty,
            receivedAt: mv.date,
            sourceLineId: line.id,
          },
        });
        const value = qty.times(cost);
        await tx.ledgerEntry.create({
          data: { ...ledgerBase, productId: p.id, warehouseId: mv.warehouseId, batchId: batch.id, lineId: line.id, qtyChange: qty, unitCost: cost, value },
        });
        await tx.stockMovementLine.update({ where: { id: line.id }, data: { totalCost: value } });
        await tx.product.update({ where: { id: p.id }, data: { lastCost: cost } });
        if (line.poLineId) {
          await tx.purchaseOrderLine.update({ where: { id: line.poLineId }, data: { qtyReceived: { increment: qty } } });
        }
        docValue = docValue.plus(value);
        break;
      }

      /* ---------------- ISSUE & SALES_ISSUE ---------------- */
      case "ISSUE":
      case "SALES_ISSUE": {
        if (qty.lte(0)) throw new InventoryError("INVALID_QTY", { product: p.name });
        const takes = await consumeLayers(tx, { productId: p.id, productName: p.name, warehouseId: mv.warehouseId, qty, trackExpiry: p.trackExpiry });
        let total = ZERO;
        for (const t of takes) {
          const value = t.qty.times(t.unitCost);
          total = total.plus(value);
          await tx.batchConsumption.create({ data: { lineId: line.id, batchId: t.batchId, qty: t.qty, unitCost: t.unitCost } });
          await tx.ledgerEntry.create({
            data: { ...ledgerBase, productId: p.id, warehouseId: mv.warehouseId, batchId: t.batchId, lineId: line.id, qtyChange: t.qty.neg(), unitCost: t.unitCost, value: value.neg() },
          });
        }
        await tx.stockMovementLine.update({ where: { id: line.id }, data: { unitCost: total.div(qty), totalCost: total } });
        docValue = docValue.plus(total);
        break;
      }

      /* ---------------- TRANSFER ---------------- */
      case "TRANSFER": {
        if (!mv.toWarehouseId) throw new InventoryError("MISSING_TARGET");
        if (mv.toWarehouseId === mv.warehouseId) throw new InventoryError("SAME_WAREHOUSE");
        if (qty.lte(0)) throw new InventoryError("INVALID_QTY", { product: p.name });
        const takes = await consumeLayers(tx, { productId: p.id, productName: p.name, warehouseId: mv.warehouseId, qty, trackExpiry: p.trackExpiry });
        let total = ZERO;
        for (const t of takes) {
          const value = t.qty.times(t.unitCost);
          total = total.plus(value);
          await tx.batchConsumption.create({ data: { lineId: line.id, batchId: t.batchId, qty: t.qty, unitCost: t.unitCost } });
          await tx.ledgerEntry.create({
            data: { ...ledgerBase, productId: p.id, warehouseId: mv.warehouseId, batchId: t.batchId, lineId: line.id, qtyChange: t.qty.neg(), unitCost: t.unitCost, value: value.neg() },
          });
          // Recreate the layer at destination — same cost, lot, expiry and FIFO age.
          const dest = await tx.batch.create({
            data: {
              productId: p.id,
              warehouseId: mv.toWarehouseId,
              batchNo: t.batchNo,
              expiryDate: t.expiryDate,
              unitCost: t.unitCost,
              qtyReceived: t.qty,
              qtyRemaining: t.qty,
              receivedAt: t.receivedAt,
              sourceLineId: line.id,
            },
          });
          await tx.ledgerEntry.create({
            data: { ...ledgerBase, productId: p.id, warehouseId: mv.toWarehouseId, batchId: dest.id, lineId: line.id, qtyChange: t.qty, unitCost: t.unitCost, value },
          });
        }
        await tx.stockMovementLine.update({ where: { id: line.id }, data: { unitCost: total.div(qty), totalCost: total } });
        docValue = docValue.plus(total);
        break;
      }

      /* ---------------- ADJUSTMENT ---------------- */
      case "ADJUSTMENT": {
        const onHand = await getOnHand(tx, p.id, mv.warehouseId);
        // Prefer counted quantity (computed at posting time so drafts never go stale).
        const diff = line.countedQty !== null && line.countedQty !== undefined ? D(line.countedQty).minus(onHand) : qty;
        if (diff.isZero()) {
          await tx.stockMovementLine.update({ where: { id: line.id }, data: { qty: ZERO, totalCost: ZERO } });
          break;
        }
        if (diff.gt(0)) {
          const cost = D(line.unitCost).gt(0) ? D(line.unitCost) : D(p.lastCost);
          const batch = await tx.batch.create({
            data: {
              productId: p.id,
              warehouseId: mv.warehouseId,
              batchNo: line.batchNo ?? "ADJ",
              expiryDate: line.expiryDate,
              unitCost: cost,
              qtyReceived: diff,
              qtyRemaining: diff,
              receivedAt: mv.date,
              sourceLineId: line.id,
            },
          });
          const value = diff.times(cost);
          await tx.ledgerEntry.create({
            data: { ...ledgerBase, productId: p.id, warehouseId: mv.warehouseId, batchId: batch.id, lineId: line.id, qtyChange: diff, unitCost: cost, value },
          });
          await tx.stockMovementLine.update({ where: { id: line.id }, data: { qty: diff, unitCost: cost, totalCost: value } });
          docValue = docValue.plus(value);
        } else {
          const out = diff.abs();
          const takes = await consumeLayers(tx, { productId: p.id, productName: p.name, warehouseId: mv.warehouseId, qty: out, trackExpiry: p.trackExpiry });
          let total = ZERO;
          for (const t of takes) {
            const value = t.qty.times(t.unitCost);
            total = total.plus(value);
            await tx.batchConsumption.create({ data: { lineId: line.id, batchId: t.batchId, qty: t.qty, unitCost: t.unitCost } });
            await tx.ledgerEntry.create({
              data: { ...ledgerBase, productId: p.id, warehouseId: mv.warehouseId, batchId: t.batchId, lineId: line.id, qtyChange: t.qty.neg(), unitCost: t.unitCost, value: value.neg() },
            });
          }
          await tx.stockMovementLine.update({ where: { id: line.id }, data: { qty: diff, unitCost: total.div(out), totalCost: total.neg() } });
          docValue = docValue.plus(total);
        }
        break;
      }
    }
  }

  if (mv.purchaseOrderId) await refreshPurchaseOrderStatus(tx, mv.purchaseOrderId);

  return tx.stockMovement.update({
    where: { id: mv.id },
    data: { status: "POSTED", postedAt: new Date(), totalValue: docValue },
  });
}

export async function cancelDraft(db: Db, movementId: string) {
  const mv = await db.stockMovement.findUnique({ where: { id: movementId } });
  if (!mv) throw new InventoryError("NOT_FOUND");
  if (mv.status !== "DRAFT") throw new InventoryError("NOT_DRAFT", { number: mv.number });
  return db.stockMovement.update({ where: { id: movementId }, data: { status: "CANCELLED" } });
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export type DraftLineInput = {
  productId: string;
  qty?: Num;
  countedQty?: Num | null;
  unitCost?: Num;
  batchNo?: string | null;
  expiryDate?: Date | null;
  poLineId?: string | null;
};

export type DraftInput = {
  type: MovementType;
  warehouseId: string;
  toWarehouseId?: string | null;
  supplierId?: string | null;
  purchaseOrderId?: string | null;
  reference?: string | null;
  notes?: string | null;
  date?: Date;
  createdById?: string | null;
  lines: DraftLineInput[];
};

function lineData(l: DraftLineInput) {
  return {
    productId: l.productId,
    qty: D(l.qty ?? 0),
    countedQty: l.countedQty === null || l.countedQty === undefined || l.countedQty === "" ? null : D(l.countedQty),
    unitCost: D(l.unitCost ?? 0),
    batchNo: l.batchNo || null,
    expiryDate: l.expiryDate ?? null,
    poLineId: l.poLineId ?? null,
  };
}

export async function createDraftTx(tx: Tx, input: DraftInput) {
  const date = input.date ?? new Date();
  const number = await nextNumber(tx, MOVEMENT_PREFIX[input.type], date);
  return tx.stockMovement.create({
    data: {
      number,
      type: input.type,
      warehouseId: input.warehouseId,
      toWarehouseId: input.toWarehouseId || null,
      supplierId: input.supplierId || null,
      purchaseOrderId: input.purchaseOrderId || null,
      reference: input.reference || null,
      notes: input.notes || null,
      date,
      createdById: input.createdById || null,
      lines: { create: input.lines.map(lineData) },
    },
  });
}

export async function createDraft(db: Db, input: DraftInput) {
  return db.$transaction((tx) => createDraftTx(tx, input));
}

export async function updateDraft(db: Db, movementId: string, input: Omit<DraftInput, "type">) {
  return db.$transaction(async (tx) => {
    const mv = await tx.stockMovement.findUnique({ where: { id: movementId } });
    if (!mv) throw new InventoryError("NOT_FOUND");
    if (mv.status !== "DRAFT") throw new InventoryError("NOT_DRAFT", { number: mv.number });
    await tx.stockMovementLine.deleteMany({ where: { movementId } });
    return tx.stockMovement.update({
      where: { id: movementId },
      data: {
        warehouseId: input.warehouseId,
        toWarehouseId: input.toWarehouseId || null,
        supplierId: input.supplierId || null,
        reference: input.reference || null,
        notes: input.notes || null,
        date: input.date ?? mv.date,
        lines: { create: input.lines.map(lineData) },
      },
    });
  });
}

/* ------------------------------------------------------------------ */
/* Purchasing                                                          */
/* ------------------------------------------------------------------ */

export async function refreshPurchaseOrderStatus(tx: Tx, purchaseOrderId: string) {
  const po = await tx.purchaseOrder.findUnique({ where: { id: purchaseOrderId }, include: { lines: true } });
  if (!po || po.status === "CANCELLED") return;
  const allReceived = po.lines.every((l) => D(l.qtyReceived).gte(l.qtyOrdered));
  const anyReceived = po.lines.some((l) => D(l.qtyReceived).gt(0));
  const status = allReceived ? "RECEIVED" : anyReceived ? "PARTIAL" : po.status;
  if (status !== po.status) await tx.purchaseOrder.update({ where: { id: po.id }, data: { status } });
}

export type ReceiveLineInput = { poLineId: string; qty: Num; batchNo?: string | null; expiryDate?: Date | null };

/** Receive (part of) a purchase order: creates and posts a RECEIPT in one transaction. */
export async function receivePurchaseOrder(
  db: Db,
  args: { purchaseOrderId: string; lines: ReceiveLineInput[]; date?: Date; createdById?: string | null; reference?: string | null },
) {
  return db.$transaction(
    async (tx) => {
      const po = await tx.purchaseOrder.findUnique({ where: { id: args.purchaseOrderId }, include: { lines: { include: { product: true } } } });
      if (!po) throw new InventoryError("NOT_FOUND");
      const lines: DraftLineInput[] = [];
      for (const r of args.lines) {
        const qty = D(r.qty);
        if (qty.isZero()) continue;
        const pl = po.lines.find((l) => l.id === r.poLineId);
        if (!pl) throw new InventoryError("NOT_FOUND");
        if (qty.lt(0)) throw new InventoryError("INVALID_QTY", { product: pl.product.name });
        const open = D(pl.qtyOrdered).minus(pl.qtyReceived);
        if (qty.gt(open)) throw new InventoryError("OVER_RECEIPT", { product: pl.product.name, open: open.toString() });
        lines.push({ productId: pl.productId, qty, unitCost: pl.unitCost, batchNo: r.batchNo, expiryDate: r.expiryDate, poLineId: pl.id });
      }
      if (lines.length === 0) throw new InventoryError("EMPTY_DOCUMENT", { number: po.number });
      const mv = await createDraftTx(tx, {
        type: "RECEIPT",
        warehouseId: po.warehouseId,
        supplierId: po.supplierId,
        purchaseOrderId: po.id,
        reference: args.reference ?? po.number,
        date: args.date,
        createdById: args.createdById,
        lines,
      });
      return postMovementTx(tx, mv.id);
    },
    { timeout: 60_000 },
  );
}
