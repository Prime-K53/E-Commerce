import { TrackForm } from "@/components/track-form";
import { getLang } from "@/lib/lang";

export default async function TrackPage() {
  const lang = await getLang();
  return <TrackForm lang={lang} />;
}