import Link from "next/link";
import { MapPin, MessageCircle, Phone, Truck } from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

const linkClass =
  "block py-1 text-left text-[13px] text-ink-muted transition-colors hover:text-navy-900 dark:text-navy-100/70 dark:hover:text-white";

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
    <footer className="no-print mt-14 hidden border-t-2 border-t-navy-900 bg-white text-ink lg:block dark:border-navy-800 dark:bg-[#0b1930]">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-[19px] font-semibold tracking-tight text-navy-900 dark:text-white">
              {settings["shop.name"] ?? "Prime Printing"}
            </p>
            <p className="mt-2 max-w-[26ch] text-[13px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              {settings[`shop.tagline.${lang}`] ?? settings["shop.tagline.en"] ?? t(lang, "footer.about")}
            </p>
            <div className="mt-3 space-y-1 text-[12px] text-ink-muted dark:text-navy-100/70">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-verdigris" aria-hidden="true" />
                {settings["shop.address"] ?? "Dedza, Malawi"}
              </p>
              {phone && (
                <p className="flex items-center gap-2 font-mono tabular-nums">
                  <Phone className="h-4 w-4 shrink-0 text-verdigris" aria-hidden="true" />
                  {phone}
                </p>
              )}
              {whatsapp && (
                <a
                  href={waLink(whatsapp, message)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 transition-colors hover:text-navy-900"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-verdigris" aria-hidden="true" />
                  {t(lang, "footer.contact")}
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-sans text-[12px] font-semibold text-navy-900 dark:text-white">
              Shop
            </h3>
            <div className="mt-2.5">
              <Link href="/shop" className={linkClass}>
                {t(lang, "nav.shop")}
              </Link>
              <Link href="/categories" className={linkClass}>
                {t(lang, "nav.categories")}
              </Link>
              <Link href="/printing-services" className={linkClass}>
                {t(lang, "nav.printingServices")}
              </Link>
              <Link href="/custom-printing" className={linkClass}>
                {t(lang, "nav.customPrinting")}
              </Link>
              <Link href="/bulk-wholesale" className={linkClass}>
                {t(lang, "nav.bulkWholesale")}
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-[12px] font-semibold text-navy-900 dark:text-white">
              Orders & Account
            </h3>
            <div className="mt-2.5">
              <Link href="/request-quote" className={linkClass}>
                {t(lang, "nav.requestQuote")}
              </Link>
              <Link href="/track" className={linkClass}>
                {t(lang, "nav.track")}
              </Link>
              <Link href="/account" className={linkClass}>
                {t(lang, "nav.myAccount")}
              </Link>
              <Link href="/cart" className={linkClass}>
                {t(lang, "nav.cart")}
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-[12px] font-semibold text-navy-900 dark:text-white">
              Payments & Hours
            </h3>
            <div className="mt-2.5 space-y-1.5 text-[12px] leading-relaxed text-ink-muted dark:text-navy-100/70">
              <p>Airtel Money · TNM Mpamba · Bank transfer · Cash at pickup</p>
              <p>Mon – Sat, 07:30 – 17:30</p>
              <p className="flex items-start gap-2">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-verdigris" aria-hidden="true" />
                {t(lang, "footer.freeDelivery")}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[12px] text-ink-subtle dark:border-navy-800 dark:text-navy-100/50">
          <p>
            © {new Date().getFullYear()} {settings["shop.name"] ?? "Prime Printing"} —{" "}
            {t(lang, "footer.rights")}
          </p>
          <p>All prices displayed in Malawi Kwacha (MWK)</p>
        </div>
      </div>
    </footer>
  );
}