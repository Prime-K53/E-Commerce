import { TrackForm } from "@/components/track-form";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export default async function TrackPage() {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  return (
    <TrackForm
      lang={lang}
      supportWhatsApp={settings["notify.adminWhatsapp"] || settings["shop.whatsapp"] || ""}
    />
  );
}
