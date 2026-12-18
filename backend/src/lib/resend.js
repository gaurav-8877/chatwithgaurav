import { Resend } from "resend";
import { ENV } from "./env.js";

// The Resend SDK throws when it is constructed without a key, and this module is imported at
// boot through auth.controller -> emailHandlers. Build the client only when the key exists so
// a deployment without mail credentials still starts; sendWelcomeEmail() is a no-op then.
export const resendClient = ENV.RESEND_API_KEY ? new Resend(ENV.RESEND_API_KEY) : null;

export const sender = {
  email: ENV.EMAIL_FROM,
  name: ENV.EMAIL_FROM_NAME,
};

// Whitelist of emails allowed to receive emails in development mode
export const DEVELOPMENT_WHITELIST = [
  "gv88877@gmail.com", // Your email
  // Add other emails here that can receive emails in development
];

// Check if email sending is allowed for the given recipient
export const isEmailSendingAllowed = (recipientEmail) => {
  // Without a configured sender there is nothing to send from.
  if (!resendClient || !sender.email) return false;

  // In production, always allow
  if (ENV.NODE_ENV === "production") {
    return true;
  }

  // In development, only allow whitelisted emails
  return DEVELOPMENT_WHITELIST.includes(recipientEmail.toLowerCase());
};
