import { z } from "zod";

export const contactLimits = { name: 80, email: 254, phone: 20, subject: 120, message: 5000 } as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.")
    .max(contactLimits.name, "Nama maksimal 80 karakter."),
  email: z.string().trim().min(1, "Email wajib diisi.")
    .max(contactLimits.email, "Alamat email terlalu panjang.").email("Format email tidak valid."),
  phone: z.string().trim().max(contactLimits.phone, "Nomor telepon maksimal 20 karakter.")
    .regex(/^[\d+\-\s()]{7,20}$/, "Periksa nomor telepon. Contohnya +62 812 3456 7890.")
    .optional().or(z.literal("")),
  subject: z.string().trim().max(contactLimits.subject, "Subjek maksimal 120 karakter.").optional(),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter.")
    .max(contactLimits.message, "Pesan maksimal 5.000 karakter."),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
