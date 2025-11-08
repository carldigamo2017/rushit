import { Hono } from "hono";
// use hono/vercel for nextjs
import { handle } from 'hono/vercel';
import {
  authHandler,
  AuthConfig,
  initAuthConfig,
} from "@hono/auth-js";

import users from "@/features/users/server/route";
import carts from "@/features/carts/server/route";
import items from "@/features/items/server/route";
import stores from "@/features/stores/server/route";
import auth from "@/features/authentication/server/route";
import fileManager from "@/features/fileManager/server/route";
import transactions from "@/features/transactions/server/route";
import fileServer from "@/features/fileManager/server/fileServer/route";
import transactionsItems from "@/features/transactionsItems/server/route";
import roleChangeRequest from "@/features/roleChangeRequests/server/route";

import authConfig from "@/config/auth.config";
import { trustHostMiddleware } from "@/config/trust-host-middleware";
// Revert to "edge" if planning on running on the edge
// export const runtime = 'edge'

// function getAuthConfig(c: Context): AuthConfig {
function getAuthConfig(): AuthConfig {
  return {
    secret: process.env.AUTH_SECRET,
    ...authConfig as AuthConfig,
  };
};

// setting the url path of the route.
const app = new Hono().basePath("/api");

// Serve the uploaded files first before going to middleware (Files should be in Public). 
app.route("/", fileServer);

app.use("*", initAuthConfig(getAuthConfig));
app.use("/auth/*", trustHostMiddleware);
app.use("/auth/*", authHandler());

// chain the api routes below.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app
  .route("/users", users)
  .route("/items", items)
  .route("/carts", carts)
  .route("/stores", stores)
  .route("/authentication", auth)
  .route("/fileManager", fileManager)
  .route("/transactions", transactions)
  .route("/transactionsItems", transactionsItems)
  .route("/roleChangeRequest", roleChangeRequest)

export const GET = handle(app)
export const POST = handle(app)
export const PATCH = handle(app)
export const DELETE = handle(app)

// enable RPC with larger applications
export type AppType = typeof routes;