import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { prisma as db } from "@/lib/db";
import { postMovement, createDraft, cancelDraft, InventoryError } from "@/server/inventory/engine";

describe("Inventory Engine", () => {
  let w1: string, p1: string, p2: string; // p1: FIFO, p2: FEFO

  beforeEach(async () => {
    // Clean up
    await db.batchConsumption.deleteMany();
    await db.ledgerEntry.deleteMany();
    await db.stockMovementLine.deleteMany();
    await db.stockMovement.deleteMany();
    await db.batch.deleteMany();
    await db.product.deleteMany();
    await db.warehouse.deleteMany();
    await db.unit.deleteMany();

    const u = await db.unit.create({ data: { name: "Piece", symbol: "pcs" } });
    const w = await db.warehouse.create({ data: { code: "MAIN", name: "Main Warehouse" } });
    w1 = w.id;

    const prod1 = await db.product.create({
      data: { sku: "FIFO-01", name: "FIFO Product", unitId: u.id, trackExpiry: false },
    });
    p1 = prod1.id;

    const prod2 = await db.product.create({
      data: { sku: "FEFO-01", name: "FEFO Product", unitId: u.id, trackExpiry: true },
    });
    p2 = prod2.id;
  });

  afterAll(async () => {
    await db.$disconnect();
  });

  it("calculates FIFO cost correctly across multiple batches", async () => {
    // 1. Receive 10 @ 100
    const rec1 = await createDraft(db, {
      type: "RECEIPT",
      warehouseId: w1,
      date: new Date("2026-01-01T10:00:00Z"),
      lines: [{ productId: p1, qty: 10, unitCost: 100 }],
    });
    await postMovement(db, rec1.id);

    // 2. Receive 5 @ 120
    const rec2 = await createDraft(db, {
      type: "RECEIPT",
      warehouseId: w1,
      date: new Date("2026-01-02T10:00:00Z"),
      lines: [{ productId: p1, qty: 5, unitCost: 120 }],
    });
    await postMovement(db, rec2.id);

    // 3. Issue 12
    const issue = await createDraft(db, {
      type: "ISSUE",
      warehouseId: w1,
      lines: [{ productId: p1, qty: 12 }],
    });
    await postMovement(db, issue.id);

    // The issue should take: 10 @ 100 + 2 @ 120 = 1000 + 240 = 1240
    // Unit cost = 1240 / 12 = 103.3333333...
    const line = await db.stockMovementLine.findFirst({ where: { movementId: issue.id } });
    expect(Number(line?.totalCost)).toBe(1240);

    const batches = await db.batch.findMany({ where: { productId: p1, warehouseId: w1 }, orderBy: { receivedAt: "asc" } });
    expect(Number(batches[0].qtyRemaining)).toBe(0);
    expect(Number(batches[1].qtyRemaining)).toBe(3); // 5 - 2
  });

  it("prioritizes earliest expiry (FEFO) even if received later", async () => {
    // 1. Receive later-expiring lot first
    const rec1 = await createDraft(db, {
      type: "RECEIPT",
      warehouseId: w1,
      date: new Date("2026-01-01T10:00:00Z"),
      lines: [{ productId: p2, qty: 10, unitCost: 50, expiryDate: new Date("2026-12-31") }],
    });
    await postMovement(db, rec1.id);

    // 2. Receive earlier-expiring lot later
    const rec2 = await createDraft(db, {
      type: "RECEIPT",
      warehouseId: w1,
      date: new Date("2026-02-01T10:00:00Z"), // later receipt
      lines: [{ productId: p2, qty: 10, unitCost: 80, expiryDate: new Date("2026-06-30") }], // earlier expiry
    });
    await postMovement(db, rec2.id);

    // 3. Issue 5
    const issue = await createDraft(db, {
      type: "ISSUE",
      warehouseId: w1,
      lines: [{ productId: p2, qty: 5 }],
    });
    await postMovement(db, issue.id);

    // It should have taken from the second receipt because its expiry is earlier.
    // Cost should be 5 * 80 = 400
    const line = await db.stockMovementLine.findFirst({ where: { movementId: issue.id } });
    expect(Number(line?.totalCost)).toBe(400);
  });

  it("rejects issue if stock is insufficient", async () => {
    const issue = await createDraft(db, {
      type: "ISSUE",
      warehouseId: w1,
      lines: [{ productId: p1, qty: 1 }],
    });
    await expect(postMovement(db, issue.id)).rejects.toThrowError(/INSUFFICIENT_STOCK/);
  });
});
