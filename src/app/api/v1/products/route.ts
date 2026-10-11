import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/v1/products
// Request Body: Array of products { sku, name, salePrice, trackExpiry, categoryName }
export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate using Bearer Token
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing or invalid Authorization header" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const user = await prisma.user.findUnique({
      where: { apiKey: token }
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Unauthorized: Invalid API Key" }, { status: 403 });
    }

    // 2. Parse payload
    const body = await req.json();
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid payload format. Expected an array of products." }, { status: 400 });
    }

    // 3. Ensure a default unit exists
    let defaultUnit = await prisma.unit.findFirst();
    if (!defaultUnit) {
      defaultUnit = await prisma.unit.create({
        data: { name: "قطعة", symbol: "قطعة", allowsDecimal: false }
      });
    }
    const unitId = defaultUnit.id;

    // 4. Process products (Upsert)
    const results = {
      inserted: 0,
      updated: 0,
      errors: [] as any[]
    };

    // Use transaction for bulk operation if possible, but upsert on loop is fine for moderate batches.
    for (const item of body) {
      if (!item.sku || !item.name) {
        results.errors.push({ item, error: "Missing sku or name" });
        continue;
      }

      try {
        const existing = await prisma.product.findUnique({
          where: { sku: item.sku }
        });

        if (existing) {
          await prisma.product.update({
            where: { id: existing.id },
            data: {
              name: item.name,
              salePrice: item.salePrice !== undefined ? Number(item.salePrice) : existing.salePrice,
              trackExpiry: item.trackExpiry !== undefined ? Boolean(item.trackExpiry) : existing.trackExpiry,
            }
          });
          results.updated++;
        } else {
          await prisma.product.create({
            data: {
              sku: item.sku,
              name: item.name,
              unitId: unitId,
              salePrice: item.salePrice !== undefined ? Number(item.salePrice) : 0,
              trackExpiry: item.trackExpiry !== undefined ? Boolean(item.trackExpiry) : false,
            }
          });
          results.inserted++;
        }
      } catch (err: any) {
        results.errors.push({ sku: item.sku, error: err.message });
      }
    }

    return NextResponse.json({
      message: "Processing complete",
      results
    }, { status: 200 });

  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}
