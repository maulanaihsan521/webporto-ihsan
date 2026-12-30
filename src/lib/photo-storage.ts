import { randomUUID } from "node:crypto";
import { MAX_MEDIA_BYTES, photoMime } from "./photo-upload";
import { SUPABASE_BUCKET, isSupabaseStorageEnabled } from "./supabase-storage";

const bucket = SUPABASE_BUCKET + "-originals";
const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") + "/storage/v1";
const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

async function storage(path: string, method = "GET", data?: object, mime?: string) {
  if (!isSupabaseStorageEnabled) throw new Error("Storage unavailable");
  const res = await fetch(base + path, {
    method, cache: "no-store", redirect: "error",
    headers: {
      apikey: secret, Authorization: "Bearer " + secret,
      ...(data ? { "Content-Type": mime || "application/json" } : {}),
      "x-upsert": "false",
    },
    body: data instanceof Uint8Array ? new Uint8Array(data) : data ? JSON.stringify(data) : undefined,
  });
  if (!res.ok) throw new Error("Storage request failed (" + res.status + ")");
  return res;
}

async function requirePrivateBucket() {
  const info = await (await storage("/bucket/" + bucket)).json();
  if (info.id !== bucket || info.public !== false) throw new Error("Private archive required");
}

export async function saveOriginal(key: string, bytes: Buffer, mime: string) {
  await requirePrivateBucket();
  await storage("/object/" + bucket + "/" + key, "POST", bytes, mime);
}

export async function deleteOriginal(key: string) {
  await storage("/object/" + bucket + "/" + key, "DELETE");
}

function signedUrl(path: string) {
  if (!path?.startsWith("/object/")) throw new Error("Invalid storage link");
  return new URL(base + path);
}

export async function downloadOriginal(key: string, name: string) {
  const res = await storage("/object/sign/" + bucket + "/" + key, "POST", { expiresIn: 60 });
  const url = signedUrl((await res.json()).signedURL);
  url.searchParams.set("download", (name.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N}_ -]/gu, "_") || "foto") + "." + key.split(".").pop());
  return url;
}

// An upload URL grants write access to just one random, temporary object.
export async function prepareLargePhoto(name: string) {
  await requirePrivateBucket();
  const key = randomUUID() + "." + name.split(".").pop()!.toLowerCase();
  const res = await storage("/object/upload/sign/" + bucket + "/incoming/" + key, "POST", {});
  return { key, url: signedUrl((await res.json()).url).href };
}

export async function readLargePhoto(key: string, name: string) {
  const mime = photoMime(name);
  if (!/^[a-f0-9-]{36}\.[a-z]+$/.test(key) || !mime || !name.toLowerCase().endsWith("." + key.split(".").pop())) {
    throw new Error("Invalid upload");
  }
  const path = "incoming/" + key;
  const res = await storage("/object/authenticated/" + bucket + "/" + path);
  try {
    if (Number(res.headers.get("content-length")) > MAX_MEDIA_BYTES) throw new Error("File too large");
    const file = new File([await res.arrayBuffer()], name, { type: mime });
    if (!file.size || file.size > MAX_MEDIA_BYTES) throw new Error("Invalid file size");
    return file;
  } finally {
    await deleteOriginal(path);
  }
}
