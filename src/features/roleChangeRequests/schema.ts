import * as z from "zod";
import { UserRoleDB } from "@/db/schema/users";

export const RequestRoleChangeSchema = z.object({
  id:                     z.number().optional(),
  userId:                 z.string(),
  role:                   z.enum([
                            UserRoleDB.SUPER_ADMIN,
                            UserRoleDB.ADMIN,
                            UserRoleDB.STORE_OWNER,
                            UserRoleDB.STORE_MANAGER,
                            UserRoleDB.DELIVERY_RIDER,
                            UserRoleDB.USER
                          ]),
  description:             z.string().max(400).nullable(),
})