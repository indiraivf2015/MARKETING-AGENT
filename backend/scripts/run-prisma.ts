/**
 * Runs Prisma CLI after loading .env and assembling DATABASE_URL from PG_* vars.
 * Usage: tsx scripts/run-prisma.ts <prisma args...>
 */
import { config } from "dotenv";
import { resolve } from "path";
import { spawnSync } from "child_process";
import { ensureDatabaseUrlFromPgEnv } from "../src/config/database-url";

config({ path: resolve(__dirname, "../.env") });
ensureDatabaseUrlFromPgEnv();

const prismaArgs = process.argv.slice(2);
const result = spawnSync("npx", ["prisma", ...prismaArgs], {
  stdio: "inherit",
  cwd: resolve(__dirname, ".."),
  shell: true,
  env: process.env,
});

process.exit(result.status ?? 1);
