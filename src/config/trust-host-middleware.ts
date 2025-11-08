import type { Context, Next } from "hono";

// This is just a patch function and might be change on the future.
// TODO: check for hono and authjs update and upgrade.

// Middleware to patch the request URL based on forwarded headers.
// Will remove the port for https trusted host.
export const trustHostMiddleware = async (c: Context, next: Next) => {
  if (process.env.AUTH_TRUST_HOST !== 'true') return next();

  const proto = c.req.header('x-forwarded-proto');
  const host = c.req.header('x-forwarded-host') ?? c.req.header('host');

  if (!proto || !host) {
    console.warn('Missing x-forwarded-proto or x-forwarded-host headers.');
    return next();
  }

  try {
    const updatedUrl = new URL(c.req.url);
    updatedUrl.protocol = proto;
    updatedUrl.host = host;
    // remove the port for https protocol because it is a sensitive data.
    // it would cause error.
    if (proto === "https") {
      updatedUrl.port = '';
    }

    const updatedRequest = new Request(updatedUrl.toString(), c.req.raw);
    (c.req as { raw: Request }).raw = updatedRequest;
  }
  catch (error) {
    console.warn('Error modifying request URL:', error);
  }

  return next();
};