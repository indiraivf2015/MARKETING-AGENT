import { existsSync } from "fs";
import { config } from "dotenv";
import { resolve } from "path";
import { ensureDatabaseUrlFromPgEnv } from "./database-url";

// Prefer backend/.env next to this module so `nest start` works when cwd is the repo root.
const envNextToPackage = resolve(__dirname, "../../.env");
const envInCwd = resolve(process.cwd(), ".env");
const envPath = existsSync(envNextToPackage) ? envNextToPackage : envInCwd;

config({ path: envPath });
ensureDatabaseUrlFromPgEnv();
