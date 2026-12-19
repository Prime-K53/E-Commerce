import { CheckoutForm } from "@/components/checkout-form";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const lang = await getLang();
  const settings = await getSettings();
  const deliveryFee = Number(settings["delivery.fee"] ?? 0) || 0;
  const freeAbove = Number(settings["delivery.freeAbove"] ?? 0) || 0;

  return <CheckoutForm lang={lang} deliveryFee={deliveryFee} freeAbove={freeAbove} />;
}