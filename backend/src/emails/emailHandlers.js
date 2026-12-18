import {
  createWelcomeEmailTemplate,
  createPasswordResetEmailTemplate,
} from "../emails/emailTemplates.js";
import { sendEmail } from "../lib/mailer.js";

/**
 * Send welcome email to new user
 * @param {string} email - Recipient email
 * @param {string} name - User's name
 * @param {string} clientURL - Client URL for email links
 * @returns {Object} - { success: boolean, message: string }
 */
export const sendWelcomeEmail = async (email, name, clientURL) => {
  try {
    const sent = await sendEmail({
      to: email,
      subject: "Welcome to Chatify!",
      html: createWelcomeEmailTemplate(name, clientURL),
    });
    if (!sent) {
      console.warn("[Email] No mail transport configured: welcome email skipped");
      return { success: false, message: "Email not configured", skipped: true };
    }
    console.log(`[Email] Welcome email sent to ${email} via ${sent.provider}`, sent.id);
    return { success: true, message: "Welcome email sent successfully", data: sent };
  } catch (error) {
    console.error("[Email] Unexpected error in sendWelcomeEmail:", error);
    return { success: false, message: `Unexpected error sending welcome email: ${error.message}`, error };
  }
};

/**
 * Send password-reset email with a single-use link.
 * @returns {Object} - { success: boolean, message: string }
 */
export const sendPasswordResetEmail = async (email, name, resetURL) => {
  try {
    const sent = await sendEmail({
      to: email,
      subject: "Reset your Chatify password",
      html: createPasswordResetEmailTemplate(name, resetURL),
      text: `Hi ${name},\n\nUse this link to reset your Chatify password (valid for 30 minutes):\n${resetURL}\n\nIf you did not request this, ignore this email.`,
    });
    if (!sent) {
      console.warn("[Email] No mail transport configured: password reset email skipped");
      return { success: false, message: "Email not configured", skipped: true };
    }
    console.log(`[Email] Password reset email sent to ${email} via ${sent.provider}`, sent.id);
    return { success: true, message: "Password reset email sent", data: sent };
  } catch (error) {
    console.error("[Email] Error sending password reset email:", error);
    return { success: false, message: `Failed to send password reset email: ${error.message}`, error };
  }
};
