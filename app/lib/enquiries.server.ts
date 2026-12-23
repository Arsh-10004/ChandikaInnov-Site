import { randomUUID } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { Enquiry } from "./enquiry.ts";

const file = path.resolve("data", "enquiries.jsonl");

/** Saves the enquiry and returns the reference shown to the sender. One JSON object per line; JSON.stringify escapes newlines, so input cannot forge a record. */
export async function saveEnquiry(enquiry: Enquiry) {
  await mkdir(path.dirname(file), { recursive: true });
  const id = randomUUID();
  await appendFile(file, JSON.stringify({ id, receivedAt: new Date().toISOString(), ...enquiry }) + "\n");
  return id.slice(0, 8).toUpperCase();
}

// ponytail: one limit shared by all visitors, reset on restart. Limit per IP at the proxy when this goes public.
const MAX_PER_MINUTE = 20;
let recent: number[] = [];

export function overLimit(now = Date.now()) {
  recent = recent.filter((t) => now - t < 60_000);
  if (recent.length >= MAX_PER_MINUTE) return true;
  recent.push(now);
  return false;
}
