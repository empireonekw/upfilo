// npm run dev: starts MongoDB on this computer (data in .data/mongo), then Next.js.
// With MONGODB_URI in .env.local, that database is used and nothing is started here.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
if (existsSync(path.join(root, ".env.local"))) process.loadEnvFile(path.join(root, ".env.local"));

let mongo;
if (!process.env.MONGODB_URI) {
  const { MongoMemoryServer } = await import("mongodb-memory-server-core");
  const dbPath = path.join(root, ".data", "mongo");
  mkdirSync(dbPath, { recursive: true });
  console.log("Starting MongoDB (the first time it is downloaded, which takes a few minutes)");
  mongo = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: "wiredTiger" } });
  process.env.MONGODB_URI = mongo.getUri("upfilo");
}

const next = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "dev", ...process.argv.slice(2)], { cwd: root, stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => next.kill(signal));
next.on("exit", async (code) => {
  await mongo?.stop({ doCleanup: false });
  process.exit(code ?? 0);
});
