import { getSiteSettings } from "@/infrastructure/repositories/settings-repository";
import { WhatsAppIcon } from "@/presentation/components/ui/whatsapp-icon";

export async function WhatsAppButton() {
  const settings = await getSiteSettings();
  if (!settings.whatsappNumber) return null;

  return (
    <a
      href={`https://wa.me/${settings.whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105"
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
