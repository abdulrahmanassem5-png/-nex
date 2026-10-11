const { Pool } = require("pg");
const cs = "postgresql://postgres.iapcemuvmpnxrqopocoq:ADB32526585%23@aws-0-eu-west-1.pooler.supabase.com:5432/postgres";
const pool = new Pool({ connectionString: cs });
(async () => {
  try {
    const r = await pool.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY 1");
    console.log("TABLES " + r.rows.map((x) => x.tablename).join(","));
  } catch (e) { console.log("Q FAIL " + e.message.slice(0, 200)); }
  await pool.end();
})();
