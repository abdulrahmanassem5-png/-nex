const bcrypt = require("bcryptjs");
const { Pool } = require("pg");
const cs = "postgresql://postgres.iapcemuvmpnxrqopocoq:ADB32526585%23@aws-0-eu-west-1.pooler.supabase.com:5432/postgres";
const pool = new Pool({ connectionString: cs });
(async () => {
  const r = await pool.query(`SELECT id, email, "passwordHash", "isActive", role FROM "User" WHERE email='admin'`);
  console.log("ROW " + JSON.stringify(r.rows.map((x) => ({ email: x.email, active: x.isActive, role: x.role, hashLen: x.passwordHash.length, hashHead: x.passwordHash.slice(0, 7) }))));
  if (r.rows.length) {
    const ok = await bcrypt.compare("Admin@123", r.rows[0].passwordHash);
    console.log("BCRYPT TEST " + ok);
  }
  await pool.end();
})().catch((e) => { console.log("FAIL " + e.message.slice(0, 300)); process.exit(1); });
