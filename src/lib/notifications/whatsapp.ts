import { db } from "@/lib/db";

export interface WhatsAppProvider {
  configured(): boolean;
  send(to: string, template: string, variables: Record<string, string>): Promise<{ ok: boolean; error?: string }>;
}

function envConfigured(keys: string[]): boolean {
  return keys.every((k) => Boolean(process.env[k]));
}

export const whatsAppProvider: WhatsAppProvider = {
  configured: () => envConfigured(["WHATSAPP_API_URL", "WHATSAPP_TOKEN"]),
  async send(to, template, variables) {
    if (!this.configured()) {
      return { ok: false, error: "WhatsApp provider is not configured." };
    }
    try {
      const response = await fetch(`${process.env.WHATSAPP_API_URL}/messages`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        },
        body: JSON.stringify({ to, template, variables }),
      });
      if (!response.ok) {
        return { ok: false, error: `Provider returned HTTP ${response.status}` };
      }
      return { ok: true };
    } catch (error) {
      return { ok: false, error: (error as Error).message };
    }
  },
};

export async function notifyWhatsApp(
  recipient: { phone?: string | null; consentWhatsApp?: boolean },
  template: string,
  variables: Record<string, string>
): Promise<void> {
  try {
    if (!recipient.consentWhatsApp || !recipient.phone) return;
    const result = await whatsAppProvider.send(recipient.phone, template, variables);
    if (!result.ok) {
      // WhatsApp failure never blocks the portal; recorded on the notification record by callers
    }
  } catch {
    // never throw into business flows
  }
}
