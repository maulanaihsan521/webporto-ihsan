import { MessageCircle } from "lucide-react";
import { isValidSocialUrl } from "@/lib/social-utils";

export function WhatsAppFloat({ whatsappUrl = "" }: { whatsappUrl?: string }) {
  const number = whatsappUrl.trim().replace(/[()+ -]/g, "");
  const href = /^\d{8,15}$/.test(number) ? "https://wa.me/" + number : whatsappUrl;
  if (!isValidSocialUrl(href)) return null;
  return (
    <a className="whatsapp-link" aria-label="Chat WhatsApp" href={href} target="_blank" rel="noopener noreferrer">
      <MessageCircle size={21} />
    </a>
  );
}
