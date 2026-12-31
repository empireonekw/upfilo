import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { dataDir } from "./db";

/** Uploads can hold passports, so each file is encrypted before it reaches the disk. */
export const MAX_FILE = 10 * 1024 * 1024;

const folder = () => path.join(dataDir(), "documents");
const place = (id: string) => {
  if (!/^doc_[0-9a-f]{18}$/.test(id)) throw new Error("Bad document id");
  return path.join(folder(), `${id}.bin`);
};
function key() {
  const live = process.env.NODE_ENV === "production";
  const secret = process.env.DOCUMENTS_KEY || (live ? "" : process.env.BETTER_AUTH_SECRET || "local-only");
  if (!secret) throw new Error("Set DOCUMENTS_KEY before accepting files.");
  return Buffer.from(hkdfSync("sha256", secret, "upfilo", "documents", 32));
}

export function writeDocument(id: string, content: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(content), cipher.final()]);
  mkdirSync(folder(), { recursive: true });
  writeFileSync(place(id), Buffer.concat([iv, cipher.getAuthTag(), body]));
}
export function readDocument(id: string): Buffer | null {
  if (!existsSync(place(id))) return null;
  const raw = readFileSync(place(id));
  const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
}
export const deleteDocument = (id: string) => rmSync(place(id), { force: true });

/** Looks at the content itself, because a file name can say anything. */
function sniff(b: Buffer): { mime: string; ext: string } | null {
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return { mime: "application/pdf", ext: "pdf" };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return { mime: "image/png", ext: "png" };
  if (b.subarray(0, 4).toString("hex") === "504b0304" && b.includes("word/")) return { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ext: "docx" };
  return null;
}

export async function checkFile(file: unknown, allowWord = false): Promise<{ error: string } | { content: Buffer; name: string; mime: string }> {
  if (!(file instanceof File) || !file.size) return { error: "Choose a file." };
  if (file.size > MAX_FILE) return { error: "Choose a file under 10 MB." };
  const content = Buffer.from(await file.arrayBuffer());
  const type = sniff(content);
  if (!type || (type.ext === "docx" && !allowWord)) return { error: `Use a PDF, JPG or PNG${allowWord ? " or Word" : ""} file.` };
  const stem = file.name.replace(/\.[^.]*$/, "").replace(/[^\p{L}\p{N} ._-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "document";
  return { content, name: `${stem}.${type.ext}`, mime: type.mime };
}
