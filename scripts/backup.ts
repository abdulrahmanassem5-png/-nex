import { exec } from "child_process";
import fs from "fs";
import path from "path";
import "dotenv/config";

const backupDir = process.env.BACKUP_DIR || path.join(process.cwd(), "backups");
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// Format: backup-YYYY-MM-DD-HH-MM-SS.sql
const date = new Date();
const timestamp = date.toISOString().replace(/T/, '-').replace(/:/g, '-').split('.')[0];
const filename = `backup-${timestamp}.sql`;
const filepath = path.join(backupDir, filename);

// The DIRECT_URL is needed for pg_dump in Supabase (pooler port 6543 doesn't support pg_dump)
const dbUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!dbUrl) {
  console.error("No DATABASE_URL or DIRECT_URL found in .env");
  process.exit(1);
}

console.log(`Starting backup to ${filepath}...`);

const command = `pg_dump "${dbUrl}" -f "${filepath}" --clean --if-exists --no-owner --no-privileges`;

exec(command, (error, stdout, stderr) => {
  if (error) {
    console.error(`Backup failed: ${error.message}`);
    return;
  }
  if (stderr) {
    console.warn(`pg_dump stderr: ${stderr}`);
  }
  console.log(`Backup completed successfully: ${filepath}`);
});
