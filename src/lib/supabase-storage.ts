/**
 * Supabase Storage — uses the Storage REST API (no extra SDK dependency).
 *
 * Files uploaded here are stored permanently in a Supabase Storage bucket,
 * so they survive re-deploys (unlike /tmp or public/uploads on serverless).
 *
 * Required env vars:
 *   NEXT_PUBLIC_SUPABASE_URL   e.g. https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY  (secret — server only, never expose to client)
 *   SUPABASE_STORAGE_BUCKET    bucket name (default: "media")
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
export const SUPABASE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "media";

export const isSupabaseStorageEnabled = !!(
  SUPABASE_URL &&
  SERVICE_ROLE_KEY &&
  !SERVICE_ROLE_KEY.startsWith("your_")
);

/** Public URL for an object in the bucket. */
export function supabasePublicUrl(key: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${key}`;
}

/** True if the given URL points at this project's Supabase Storage bucket. */
export function isSupabaseStorageUrl(url: string): boolean {
  return !!SUPABASE_URL && url.startsWith(supabasePublicUrl(""));
}

/**
 * Ensure the storage bucket exists (public). Safe to call repeatedly —
 * a 409 "already exists" is treated as success.
 */
export async function ensureBucket(): Promise<void> {
  if (!isSupabaseStorageEnabled) return;
  const headers = { Authorization: `Bearer ${SERVICE_ROLE_KEY}`, apikey: SERVICE_ROLE_KEY };
  const current = await fetch(`${SUPABASE_URL}/storage/v1/bucket/${SUPABASE_BUCKET}`, {
    headers, cache: "no-store",
  });
  if (current.ok) return;
  if (current.status !== 400 && current.status !== 404) throw new Error("Storage unavailable");
  const res = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ id: SUPABASE_BUCKET, name: SUPABASE_BUCKET, public: true, file_size_limit: 52428800 }),
  });
  if (!res.ok && res.status !== 409) throw new Error("Unable to create media bucket");
}

/**
 * Upload a buffer to Supabase Storage. Returns the public URL.
 */
export async function uploadToSupabase(
  key: string,
  buffer: Buffer,
  mimeType?: string,
): Promise<string> {
  if (!isSupabaseStorageEnabled) {
    throw new Error("Supabase Storage is not configured.");
  }
  await ensureBucket();

  const res = await fetch(
    `${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${key}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        apikey: SERVICE_ROLE_KEY,
        "Content-Type": mimeType || "application/octet-stream",
        "x-upsert": "false",
      },
      body: new Uint8Array(buffer),
    },
  );

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Supabase upload failed: ${res.status} ${txt}`);
  }

  return supabasePublicUrl(key);
}

/**
 * Delete an object from Supabase Storage given its public URL.
 */
export async function deleteFromSupabase(url: string): Promise<void> {
  if (!isSupabaseStorageEnabled) return;
  const marker = `/storage/v1/object/public/${SUPABASE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return; // not a Supabase Storage URL
  const key = url.substring(idx + marker.length);

  try {
    await fetch(`${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${key}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        apikey: SERVICE_ROLE_KEY,
      },
    });
  } catch (e) {
    console.error("Supabase delete error:", e);
  }
}
