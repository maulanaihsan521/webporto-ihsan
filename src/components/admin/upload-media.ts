import { MAX_MEDIA_BYTES, photoMime } from "@/lib/photo-upload";

type UploadedFile = { url: string; type: string; name: string };
type Progress = (percent: number) => void;

function send(url: string, method: "POST" | "PUT", body: FormData, progress?: Progress) {
  return new Promise<{ files?: (UploadedFile & { error?: string })[] }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.responseType = "json";
    if (method === "PUT") xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) progress?.(Math.round(95 * e.loaded / e.total));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response ?? {});
      else reject(new Error(xhr.status === 413 ? "Ukuran file melebihi batas server." :
        (method === "POST" && xhr.response?.error) || "Unggahan gagal. Coba lagi."));
    };
    xhr.onerror = xhr.onabort = () => reject(new Error("Koneksi unggahan terputus."));
    xhr.send(body);
  });
}

export async function uploadMedia(file: File, folder = "/", progress?: Progress): Promise<UploadedFile> {
  if (!file.size || file.size > MAX_MEDIA_BYTES) throw new Error("File kosong atau melebihi 20 MB.");
  const form = new FormData();
  form.set("folder", folder);
  // Leave headroom for multipart headers under the hosting request limit.
  if (file.size > 4 * 1024 * 1024 && photoMime(file.name)) {
    const res = await fetch("/api/media/original", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: file.name, size: file.size }),
    });
    const ticket = await res.json();
    if (!res.ok) throw new Error(ticket.error || "Unggahan belum bisa dimulai.");
    if (!ticket.local) {
      const body = new FormData();
      body.append("cacheControl", "3600");
      body.append("", file);
      await send(ticket.url, "PUT", body, progress);
      form.set("staged", ticket.key);
      form.set("name", file.name);
    }
  }
  if (!form.has("staged")) form.append("files", file);
  const data = await send("/api/media", "POST", form, form.has("staged") ? undefined : progress);
  const result = data.files?.[0];
  if (!result?.url || result.error) throw new Error(result?.error || "File belum tersimpan.");
  progress?.(100);
  return result;
}

export async function uploadBatch(files: FileList, folder: string, progress?: Progress) {
  const queue = Array.from(files);
  const saved: UploadedFile[] = [];
  const errors: string[] = [];
  for (const [index, file] of queue.entries()) {
    try {
      saved.push(await uploadMedia(file, folder, n => progress?.(Math.round((100 * index + n) / queue.length))));
    } catch (error) {
      errors.push(file.name + " — " + (error instanceof Error ? error.message : "Gagal diunggah."));
    }
  }
  return { saved, errors };
}
