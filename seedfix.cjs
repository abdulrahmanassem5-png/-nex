const { Pool } = require("pg");
const cs = "postgresql://postgres.iapcemuvmpnxrqopocoq:ADB32526585%23@aws-0-eu-west-1.pooler.supabase.com:5432/postgres";
const pool = new Pool({ connectionString: cs });
const uid = () => "c" + Math.random().toString(36).slice(2) + Date.now().toString(36);
(async () => {
  await pool.query(`INSERT INTO "Unit"(id, name, symbol, "createdAt") VALUES
    ($1,'قطعة','pcs',now()),($2,'كرتونة','box',now()),($3,'كيلوجرام','kg',now())
    ON CONFLICT DO NOTHING`, [uid(), uid(), uid()]);
  const w = await pool.query(`INSERT INTO "Warehouse"(id, name, code, "createdAt") VALUES ($1,'المستودع الرئيسي','MAIN',now()) ON CONFLICT (code) DO NOTHING RETURNING id`, [uid()]);
  await pool.query(`INSERT INTO "Category"(id, name, "createdAt") VALUES ($1,'بقالة',now()),($2,'ألبان وأجبان',now()) ON CONFLICT DO NOTHING`, [uid(), uid()]);
  const cat = await pool.query(`SELECT id, name FROM "Category" WHERE name IN ('بقالة','ألبان وأجبان')`);
  const units = await pool.query(`SELECT id, symbol FROM "Unit" WHERE symbol IN ('pcs','box')`);
  const g = (rows, k, v) => rows.find((r) => r[k] === v).id;
  try {
    await pool.query(`INSERT INTO "Product"(id, sku, name, "categoryId", "unitId", "trackExpiry", "createdAt", "updatedAt")
      VALUES ($1,'TEA-001','شاي العروسة 250 جم',$2,$3,true,now(),now()),($4,'CHS-001','جبنة عبور لاند فيتا 500 جم',$5,$6,true,now(),now())
      ON CONFLICT (sku) DO NOTHING`,
      [uid(), g(cat.rows, "name", "بقالة"), g(units.rows, "symbol", "pcs"), uid(), g(cat.rows, "name", "ألبان وأجبان"), g(units.rows, "symbol", "box")]);
  } catch (e) { console.log("P WARN " + e.message.slice(0, 150)); }
  const c = await pool.query(`SELECT count(*)::int AS n FROM "Product"`);
  console.log("PRODUCTS " + c.rows[0].n);
  await pool.end();
})().catch((e) => { console.log("FAIL " + e.message.slice(0, 300)); process.exit(1); });
