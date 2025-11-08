/**
 * An array of routes that are accessible to the public
 * These routes do not require authentication
 * @type {string[]}
 */
export const publicRoutes = [
  "/",
  // "/site",
];

/**
 * An array of routes that are used for authentication
 * These routes will redirect logged in users to /settings
 * @type {string[]}
 */
export const authRoutes = [
  "/sign-in",
  "/sign-up",
  "/existing-verification",
];

/**
 * The prefix for API authentication routes
 * Routes that start with this prefix are used for API authentication purposes
 * It is important to always allow Auth Api so the user can access the app.
 * @type {string}
 */
export const apiAuthPrefix = [
  "/api/auth",
  "/api/user_auth",
];

// TODO: I'm planning not to use uploadthing.
/**
 * The prefix for API Upload Thing route
 * Routes that start with this prefix are used for API authentication purposes
 * It is important to always allow Auth Api so the user can access the app.
 * @type {string}
 */
export const apiUploadthingPrefix = "/api/uploadthing";
  

/**
 * The default redirect path after logging in
 * @type {string}
 */
export const DEFAULT_LOGIN_REDIRECT = "/home";