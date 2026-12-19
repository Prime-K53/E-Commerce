import Link from "next/link";
import { MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { t, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getSettings, type Settings } from "@/lib/settings";

export async function Footer() {
  const lang = await getLang();
  const settings = await getSettings();

  const phone = settings["shop.phone"] ?? "";
  const whatsapp = settings["shop.whatsapp"] ?? "";
  const message = encodeURIComponent(
    lang === "ny"
      ? `Modulo, mofatsa sina thandizo ka printa.`
      : `Hello, I would like help with a print job.`
  );

  return (
    <footer className="mt-14 border-t-2 border-t-accent-500 bg-navy-900 text-navy-100">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <p className="text-base font-semibold tracking-tight text-white">
              {settings["shop.name"] ?? "Prime Printing"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-navy-100/70">
              {settings[`shop.tagline.${lang}`] ?? settings["shop.tagline.en"] ?? t(lang, "footer.about")}
            </p>
            <p className="mt-3 flex items-start gap-2 text-sm text-navy-100/70">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" aria-hidden="true" />
              {settings["shop.address"] ?? "Dedza, Malawi"}
            </p>
          </div>
          <div className="flex flex-col gap-2.5 text-sm">
            <a
              href={whatsapp ? waLink(whatsapp, message) : undefined}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 font-medium text-white transition hover:text-accent-100"
            >
              <MessageCircle
                className="h-4 w-4 shrink-0 text-accent-500 transition group-hover:scale-105"
                aria-hidden="true"
              />
              {t(lang, "footer.contact")}
            </a>
            {phone && (
              <span className="flex items-center gap-2 text-navy-100/70">
                <Phone className="h-4 w-4 shrink-0 text-accent-500" aria-hidden="true" />
                {phone}
              </span>
            )}
            <span className="flex items-start gap-2 text-navy-100/70">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" aria-hidden="true" />
              {t(lang, "footer.freeDelivery")}
            </span>
          </div>
        </div>
        <div className="mt-6 border-t border-white/10 pt-4 text-xs text-navy-100/50">
          © {new Date().getFullYear()} {settings["shop.name"] ?? "Prime Printing"} — {t(lang, "footer.rights")}
        </div>
      </div>
    </footer>
  );
}