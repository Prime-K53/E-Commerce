import nodemailer from "nodemailer";

function hasSmtp(): boolean {
  return Boolean(process.env.SMTP_HOST);
}

export async function sendEmail(options: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<boolean> {
  if (!hasSmtp()) {
    console.warn(`[mail] SMTP not configured; skipped: ${options.subject}`);
    return false;
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth:
      process.env.SMTP_USER || process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
  });

  try {
    await transport.sendMail({
      from:
        process.env.MAIL_FROM ??
        process.env.SMTP_USER ??
        "Prime Printing <no-reply@primeprinting.mw>",
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });
    return true;
  } catch (error) {
    console.error("[mail] Failed to send email", error);
    return false;
  }
}