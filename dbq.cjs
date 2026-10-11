const { Pool } = require("pg");
const cs = "postgresql://postgres.iapcemuvmpnxrqopocoq:ADB32526585%23@aws-0-eu-west-1.pooler.supabase.com:5432/postgres";
const pool = new Pool({ connectionString: cs });
(async () => {
  try {
    const r = await pool.query("select count(*) as n from \"Unit\"");
    console.log("UNIT COUNT " + JSON.stringify(r.rows));
  } catch (e) { console.log("Q FAIL " + e.message.slice(0, 200)); }
  try {
    const r2 = await pool.query("select email, role from \"User\" limit 5");
    console.log("USERS " + JSON.stringify(r2.rows));
  } catch (e) { console.log("U FAIL " + e.message.slice(0, 200)); }
  await pool.end();
})();
