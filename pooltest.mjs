import "dotenv/config";
import { Pool } from "pg";
const p = new Pool({ connectionString: process.env.DATABASE_URL });
try {
  const r = await p.query("select 1 as ok");
  console.log("POOLER " + JSON.stringify(r.rows));
  const u = await p.query(`SELECT email FROM "User" WHERE email='admin'`);
  console.log("ADMIN " + JSON.stringify(u.rows));
} catch (e) {
  console.log("POOLER FAIL " + String(e.message).slice(0, 250));
}
await p.end();
