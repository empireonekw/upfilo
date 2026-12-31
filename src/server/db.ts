import "server-only";
import path from "node:path";
import { MongoClient, type Db } from "mongodb";

/**
 * MongoDB holds accounts, orders and everything about them. MONGODB_URI names
 * the server and the database. On your computer `npm run dev` starts one for you.
 */
const holder = globalThis as unknown as { upfiloDb?: Promise<Db> };

/** Uploaded files stay on the disk, encrypted. */
export const dataDir = () => process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");

async function open() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set MONGODB_URI to the MongoDB address.");
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000 });
  try {
    const db = (await client.connect()).db();
    await prepare(db);
    return db;
  } catch (error) {
    await client.close();
    throw error;
  }
}

/** Creates missing indexes. Better Auth makes its own. */
async function prepare(db: Db) {
  await Promise.all([
    db.collection("orders").createIndex({ userId: 1, createdAt: -1 }),
    db.collection("orders").createIndex({ createdAt: -1 }),
    db.collection("orders").createIndex({ email: 1 }),
    db.collection("companies").createIndex({ userId: 1, createdAt: -1 }),
    db.collection("documents").createIndex({ companyId: 1, createdAt: -1 }),
    db.collection("documents").createIndex({ source: 1, name: 1 }),
    db.collection("mail").createIndex({ companyId: 1, receivedOn: -1 }),
  ]);
}

/** Opened on first use, so building the site never touches the database. */
export function getDb(): Promise<Db> {
  holder.upfiloDb ??= open().catch((error) => {
    holder.upfiloDb = undefined;
    throw error;
  });
  return holder.upfiloDb;
}
