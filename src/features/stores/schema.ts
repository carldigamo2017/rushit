import * as z from "zod";

export const StoreSchema = z.object({
  id:             z.number().optional(),
  name:           z.string()
                    .min(3, {message: "Organization name is required",}),
  slug:           z.string()
                    .min(3, {message: "Slug URL is required",}),
  contactNo:     z.string()
                  .optional()
                  .refine((val) => !val || /^\d+$/.test(val), {
                    message: "Contact number must contain only digits",
                  }),
  address:       z.string().optional(),
  image:         z.string().optional(),
})

// TODO: update schema for changing the store owner.