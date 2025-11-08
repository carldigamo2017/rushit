import * as z from "zod";

export const ItemSchema = z.object({
  id:             z.number().optional(),
  storeId:        z.number(),
  name:           z.string()
                    .min(3, {message: "Item name is required",}),
  description:    z.string().optional(),
  image:          z.string().optional(),
  price:          z.string()
                    .refine((val) => !val || /^\d+(\.\d+)?$/.test(val), {
                      message: "Price must be a positive number",
                    }),  
  quantity:       z.string()
                    .refine((val) => val === "" || /^\d+$/.test(val), {
                      message: "Quantity must be a whole number (no decimals allowed)",
                    }),
})
