import * as z from "zod";

export const SingleImageUploadSchema = z.object({
  name:       z.string().min(1, { message: "Image name is required" }),
  category:   z.string().min(1, { message: "File category is required" }),
  
  // Optional for backend if set post-upload
  imageURL:   z.string().url({ message: "Valid image URL is required" }),
});

export type SingleImageUploadData = z.infer<typeof SingleImageUploadSchema>;