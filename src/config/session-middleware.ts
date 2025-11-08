import "server-only";
import { createMiddleware } from "hono/factory";
import type { InferSelectModel } from "drizzle-orm";

import { auth } from "@/config/auth";
import { ExtendedUser } from "@/types/next-auth";
import { users } from "@/db/schema/users";

type DBUser = InferSelectModel<typeof users>;

type AdditionalContext = {
  Variables: {
    currentUser: ExtendedUser;
    isSA: boolean;
    currentUserID: string;
    currentUserEmail: string;
    currentRole: DBUser["role"];
  }
}

export const sessionMiddleware = createMiddleware<AdditionalContext>(
  async (c, next) => {
    const session = await auth();

    if (!session?.user || !session.user.id) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    c.set("currentUser", session.user);
    c.set("isSA", session.user.isSA);
    c.set("currentUserID", session.user.id);
    c.set("currentUserEmail", session.user.email);
    c.set("currentRole", session.user.role);

    await next();
  }
);