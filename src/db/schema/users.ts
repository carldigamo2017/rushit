import {
  boolean,
  int,
  timestamp,
  mysqlTable,
  primaryKey,
  varchar,
  mysqlEnum,
  uniqueIndex,
} from "drizzle-orm/mysql-core";
import { relations } from 'drizzle-orm';
import type { AdapterAccountType } from "next-auth/adapters";
import { createInsertSchema } from "drizzle-zod";

export const UserRole = mysqlEnum("role", [
  "SUPER_ADMIN",
  "ADMIN",
  "STORE_OWNER",
  "STORE_MANAGER",
  "DELIVERY_RIDER",
  "USER"
]);

export const UserRoleDB = {
  SUPER_ADMIN:      "SUPER_ADMIN",
  ADMIN:            "ADMIN",
  STORE_OWNER:      "STORE_OWNER",
  STORE_MANAGER:    "STORE_MANAGER",
  DELIVERY_RIDER:   "DELIVERY_RIDER",
  USER:             "USER"
} as const;

export const UserStatus = mysqlEnum("status", [
  "ACTIVE",
  "PENDING",
  "SUSPENDED",
  "INACTIVE"
]);

export const UserStatusDB = {
  ACTIVE:       "ACTIVE",           // User is fully verified and active
  PENDING:      "PENDING",          // Awaiting verification or approval
  SUSPENDED:    "SUSPENDED",        // Temporarily blocked (can be reactivated)
  INACTIVE:     "INACTIVE"          // User hasn't engaged for a long time or deactivated
} as const;

export const users = mysqlTable("user", {
  id:                   varchar("id", { length: 255 })
                          .primaryKey()
                          .$defaultFn(() => crypto.randomUUID()),
  email:                varchar("email", { length: 255 }).notNull().unique(),
  password:             varchar("password", { length: 255 }),
  name:                 varchar("name", { length: 255 }),
  firstName:            varchar("firstName", { length: 100 }),
  lastName:             varchar("lastName", { length: 100 }),
  middleName:           varchar("middleName", { length: 100 }),
  emailVerified:        timestamp("emailVerified", {
                          mode: "date",
                          fsp: 3,
                        }),
  birthDate:            timestamp("birthDate", { mode: "date"}),
  contactNo:            varchar("contactNo", { length: 100 }),
  address:              varchar("address", { length: 500 }),
  image:                varchar("image", { length: 255 }),
  role:                 UserRole.notNull().default("USER"),
  loginAttempt:         int("loginAttempt").default(0).notNull(),
  loginMaxAttempt:      int("loginMaxAttempt").default(5).notNull(),
  isTwoFactorEnabled:   boolean("isTwoFactorEnabled").notNull().default(false),
  isSA:                 boolean("isSA").notNull().default(false),
  isOAuth:              boolean("isOAuth").notNull().default(false),
  status:               UserStatus.notNull().default("ACTIVE"),

  createdAt:            timestamp("created_at").defaultNow().notNull(),
  updatedAt:            timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
})

export const insertUsersSchema = createInsertSchema(users);

export const accounts = mysqlTable("account", 
  {
    userId:             varchar("userId", { length: 255 })
                          .notNull()
                          .references(() => users.id, { onDelete: "cascade" }),
    type:               varchar("type", { length: 255 })
                          .$type<AdapterAccountType>()
                          .notNull(),
    provider:           varchar("provider", { length: 255 }).notNull(),
    providerAccountId:  varchar("providerAccountId", { length: 255 }).notNull(),
    refresh_token:      varchar("refresh_token", { length: 255 }),
    access_token:       varchar("access_token", { length: 500 }),
    expires_at:         int("expires_at"),
    token_type:         varchar("token_type", { length: 255 }),
    scope:              varchar("scope", { length: 255 }),
    id_token:           varchar("id_token", { length: 2048 }),
    session_state:      varchar("session_state", { length: 255 }),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
)
 
export const sessions = mysqlTable("session", {
  sessionToken: varchar("sessionToken", { length: 255 }).primaryKey(),
  userId:       varchar("userId", { length: 255 })
                  .notNull()
                  .references(() => users.id, { onDelete: "cascade" }),
  expires:      timestamp("expires", { mode: "date" }).notNull(),
})

export const authenticators = mysqlTable(
  "authenticator",
  {
    credentialID:         varchar("credentialID", { length: 255 }).notNull().unique(),
    userId:               varchar("userId", { length: 255 })
                            .notNull()
                            .references(() => users.id, { onDelete: "cascade" }),
    providerAccountId:    varchar("providerAccountId", { length: 255 }).notNull(),
    credentialPublicKey:  varchar("credentialPublicKey", {
                              length: 255,
                            }).notNull(),
    counter:              int("counter").notNull(),
    credentialDeviceType: varchar("credentialDeviceType", {
                            length: 255,
                          }).notNull(),
    credentialBackedUp:   boolean("credentialBackedUp").notNull(),
    transports:           varchar("transports", { length: 255 }),
  },
  (authenticator) => ({
    compositePk: primaryKey({
      columns: [authenticator.userId, authenticator.credentialID],
    }),
  })
)
 
export const verificationTokens = mysqlTable(
  "verificationToken",
  {
    identifier: varchar("identifier", { length: 255 }).notNull(),
    token:      varchar("token", { length: 255 }).notNull(),
    expires:    timestamp("expires", { mode: "date" }).notNull(),
    email:      varchar("email", { length: 255 }),
  },
  (verificationToken) => ({
    compositePk: primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
    emailUnique: uniqueIndex('emailUniqueIndex').on(verificationToken.email),
  })
)

// Schema for inserting a verificationTokens - can be used to validate API requests.
export const insertVerificationTokensSchema = createInsertSchema(verificationTokens);


export const existingUserVerificationTokens = mysqlTable(
  "existingUserVerificationToken",
  {
    identifier: varchar("identifier", { length: 255 }).notNull(),
    token:      varchar("token", { length: 255 }).notNull(),
    expires:    timestamp("expires", { mode: "date" }).notNull(),
    email:      varchar("email", { length: 255 }),
    prevEmail:  varchar("prevEmail", { length: 255 }),
  },
  (verificationToken) => ({
    compositePk: primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
    emailUnique: uniqueIndex('emailUniqueIndex').on(verificationToken.email),
  })
)

// Schema for inserting a existingUserVerificationTokens - can be used to validate API requests.
export const insertExistingUserVerificationTokensSchema = createInsertSchema(existingUserVerificationTokens);


export const passwordResetTokens = mysqlTable(
  "passwordResetToken",
  {
    id:         varchar("id", { length: 255 })
                  .primaryKey()
                  .$defaultFn(() => crypto.randomUUID()),
    email:      varchar("email", { length: 255 }).notNull(),
    token:      varchar("token", { length: 255 }).notNull(),
    expires:    timestamp("expires", { mode: "date" }).notNull(),
  },
  (passwordResetToken) => ({
    emailUnique: uniqueIndex('emailUniqueIndex')
      .on(
        passwordResetToken.email,
        passwordResetToken.token
      ),
  })
)

export const twoFactorTokens = mysqlTable(
  "twoFactorToken",
  {
    id:         varchar("id", { length: 255 })
                  .primaryKey()
                  .$defaultFn(() => crypto.randomUUID()),
    email:      varchar("email", { length: 255 }).notNull(),
    token:      varchar("token", { length: 255 }).notNull(),
    expires:    timestamp("expires", { mode: "date" }).notNull(),
  },
  (twoFactorToken) => ({
    emailUnique: uniqueIndex('emailUniqueIndex')
      .on(
        twoFactorToken.email,
        twoFactorToken.token
      ),
  })
)

export const twoFactorConfirmations = mysqlTable('two_factor_confirmation', {
  id:     varchar('id', { length: 255 })
            .primaryKey()
            .$defaultFn(() => crypto.randomUUID()),
  userId: varchar('user_id', { length: 255 }).notNull(),
}, (table) => ({
  userIdIndex: uniqueIndex('user_id_idx').on(table.userId),
}));

export const twoFactorConfirmationRelations = relations(twoFactorConfirmations, ({ one }) => ({
  user: one(users, {
    fields: [twoFactorConfirmations.userId],
    references: [users.id],
    relationName: 'userTwoFactorConfirmation',
  }),
}));


export const RequestStatus = mysqlEnum("status", [
  "REJECTED",
  "PENDING",
  "COMPLETED",
]);

export const RequestStatusDB = {
  REJECTED:     "REJECTED",           // Request denied.
  PENDING:      "PENDING",          // Awaiting verification or approval
  COMPLETED:    "COMPLETED",        // Request Success.
} as const;

export const userRoleChangeRequests = mysqlTable("user_role_change_requests", {
  id:                   int("id").autoincrement().primaryKey(),
  userId:               varchar("userId", { length: 255 })
                          .notNull()
                          .references(() => users.id, { onDelete: "cascade" }),
  role:                 UserRole.notNull(),
  requestStatus:        RequestStatus.notNull().default("PENDING"),
  description:          varchar("description", { length: 500 }),
  reason:               varchar("reason", { length: 500 }),
  
  createdAt:            timestamp("created_at").defaultNow().notNull(),
  updatedAt:            timestamp("updated_at").defaultNow().notNull().onUpdateNow(),     
})

export const insertUserRoleChangeRequestsSchema = createInsertSchema(userRoleChangeRequests);