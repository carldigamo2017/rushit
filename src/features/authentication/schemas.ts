import * as z from "zod";

export const SignInSchema = z.object({
  email:        z.string().email({
                  message: "Email is required",
                }),
  password:     z.string().min(1, {
                  message: "Password is required",
                }),
  code:         z.optional(z.string()),
});

export const SignUpSchema = z.object({
  name:             z.string().min(1, "Name is required"),
  email:            z.string().min(1, "Email is required")
                        .email("Invalid email"),
  password:         z.string().min(1, "Password is required")
                        .min(8, "Password must be more than 8 characters")
                        .max(32, "Password must be less than 32 characters"),
  confirmPassword:  z.string(),
})
.refine((check) => check.password === check.confirmPassword, 
  { message: "passwords must match", path: ["confirmPassword"] });


export const ResetPasswordSchema = z.object({
  email: z.string().email({
    message: "Email is required",
  }),
});

export const NewPasswordSchema = z.object({
  password:         z.string().min(1, "Password is required")
                        .min(8, "Password must be more than 8 characters")
                        .max(32, "Password must be less than 32 characters"),
  confirmPassword:  z.string(),
  token:            z.string().optional(),
})
.refine((check) => check.password === check.confirmPassword, 
  { message: "passwords must match", path: ["confirmPassword"] });

