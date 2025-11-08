import { EmailService } from "@/lib/email-service";

/**
 * This function will send 6 digit code to the email.
 * @param email - target email.
 * @param token - new token generated.
 */
export const sendTwoFactorTokenEmail = async (email: string, token: string) => {
  const subject = "2FA Code";
  const html = `<p>Your 2FA code: ${token}</p>`;

  const emailService = new EmailService();
  await emailService.sendEmail(email, subject, html);
};