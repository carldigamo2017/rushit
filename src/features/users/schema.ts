import * as z from "zod";
import { UserRoleDB } from "@/db/schema/users";

export const PersonalInfomationSchema = z.object({
  name:                 z.string(),
  firstName:            z.string().optional(),
  lastName:             z.string().optional(),
  middleName:           z.string().optional(),
  email:                z.email().optional(),
  prevEmail:            z.email().optional(),
  isTwoFactorEnabled:   z.boolean().optional(),
  role:                 z.enum([
                          UserRoleDB.SUPER_ADMIN,
                          UserRoleDB.ADMIN,
                          UserRoleDB.STORE_OWNER,
                          UserRoleDB.STORE_MANAGER,
                          UserRoleDB.DELIVERY_RIDER,
                          UserRoleDB.USER
                        ]).optional(),
  password:             z.string()
                          .transform((val) => val.trim() === "" ? undefined : val.trim())
                          .optional()
                          .refine((val) => !val || val.length >= 6, {
                            message: "Password must be at least 6 characters",
                          }),
  newPassword:          z.string()
                          .transform((val) => val.trim() === "" ? undefined : val.trim())
                          .optional()
                          .refine((val) => !val || val.length >= 6, {
                            message: "Password must be at least 6 characters",
                          }),
  // TODO: fix the typescript error for birthDate.
  // birthDate:            z.coerce.date().optional(),
  address:              z.string().optional(),
  image:                z.string().optional(),
  contactNo:            z.string()
                          .optional()
                          .refine((val) => !val || /^\d+$/.test(val), {
                            message: "Contact number must contain only digits",
                          }),
})
  .refine((data) => {
    if (data.password && !data.newPassword) {
      return false;
    }

    return true;
  }, {
    message: "New password is required!",
    path: ["newPassword"]
  })
  .refine((data) => {
    if (data.newPassword && !data.password) {
      return false;
    }

    return true;
  }, {
    message: "Password is required!",
    path: ["password"]
  })

// Need to create another schema to keep away the password and other sensitive fields.
export const FormSchema = z.object({
  name:                 z.string().nullable(),
  firstName:            z.string().nullable(),
  lastName:             z.string().nullable(),
  middleName:           z.string().nullable(),
  email:                z.string(),
  isTwoFactorEnabled:   z.optional(z.boolean()),
  role:                 z.enum([
                          UserRoleDB.SUPER_ADMIN,
                          UserRoleDB.ADMIN,
                          UserRoleDB.STORE_OWNER,
                          UserRoleDB.STORE_MANAGER,
                          UserRoleDB.DELIVERY_RIDER,
                          UserRoleDB.USER
                        ]),
  birthDate:            z.date().nullable(),
  address:              z.string().nullable(),
  image:                z.optional(z.string()),
  contactNo:            z.string().nullable(),
})