import * as z from "zod";

export const CartSchema = z.object({
  id:             z.number().optional(),
  userId:         z.string(),
  itemId:         z.number(),
  quantity:       z.string()
                    .refine((val) => val === "" || /^\d+$/.test(val), {
                      message: "Quantity must be a whole number (no decimals allowed)",
                    }),
})
