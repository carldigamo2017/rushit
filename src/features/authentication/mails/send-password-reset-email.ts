import { EmailService } from "@/lib/email-service";

const domain = process.env.NEXT_PUBLIC_APP_URL;

/**
 * This function is use to send email to reset password.
 * @param email - target email.
 * @param token - new token generated.
 */
export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resetLink = `${domain}/new-password?token=${token}`
  
  const subject = "Reset your password";
  const html = `<p>Click <a href="${resetLink}">here</a> to reset password.</p>`;

  const emailService = new EmailService();
  await emailService.sendEmail(email, subject, html);
};