import { EmailService } from "@/lib/email-service";

const domain = process.env.NEXT_PUBLIC_APP_URL || "";

/**
 * This function is use to verify new login users.
 * @param email - target email.
 * @param token - new token generated.
 */
export const sendExistingUserVerificationEmail = async (
  email: string,
  token: string
) => {
  const confirmLink = `${domain}/existing-verification?token=${token}`;

  const subject = "Confirm your email";
  const html = `<p>Click <a href="${confirmLink}">here</a> to confirm your email.</p>`;

  const emailService = new EmailService();
  await emailService.sendEmail(email, subject, html);
};