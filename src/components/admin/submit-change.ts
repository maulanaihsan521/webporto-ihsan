import { toast } from "sonner";

// Rejection keeps DeleteConfirm open so the user can retry.
export async function submitChange(url: string, options: RequestInit, success: string) {
  try {
    const res = await fetch(url, { ...options, redirect: "error" });
    if (!res.ok) throw new Error(String(res.status));
    toast.success(success);
  } catch (error) {
    toast.error("Perubahan belum tersimpan. Periksa koneksi atau sesi masuk, lalu coba lagi.");
    throw error;
  }
}
