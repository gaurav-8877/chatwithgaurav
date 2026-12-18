import nodemailer from "nodemailer";
import { ENV } from "./env.js";
import { resendClient, sender, isEmailSendingAllowed } from "./resend.js";

// Outbound SMTP transport (Amazon SES on the Maysan box). Null when not configured so callers can
// skip cleanly instead of crashing at boot.
export const mailer =
  ENV.SMTP_HOST && ENV.SMTP_USER && ENV.SMTP_PASS
    ? nodemailer.createTransport({
        host: ENV.SMTP_HOST,
        port: Number(ENV.SMTP_PORT || 587),
        secure: Number(ENV.SMTP_PORT) === 465,
        auth: { user: ENV.SMTP_USER, pass: ENV.SMTP_PASS },
      })
    : null;

export const MAIL_FROM = ENV.MAIL_FROM || "Chatify <sanjay@maysanlabs.com>";

/**
 * The one outbound path for transactional mail. Prefers SMTP (SES — delivers to anyone); falls back
 * to Resend only when SMTP is not configured. Returns { provider, id } or null when nothing is
 * configured / allowed. Throws on a provider error so callers can report it.
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  if (mailer) {
    const info = await mailer.sendMail({ from: MAIL_FROM, to, subject, html, text });
    return { provider: "smtp", id: info.messageId };
  }
  if (resendClient && isEmailSendingAllowed(to)) {
    const { data, error } = await resendClient.emails.send({
      from: `${sender.name} <${sender.email}>`,
      to,
      subject,
      html,
      ...(text ? { text } : {}),
    });
    if (error) throw new Error(error.message);
    return { provider: "resend", id: data?.id };
  }
  return null;
};
