import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required").max(60),
    lastName: z.string().trim().min(1, "Last name is required").max(60),
    email: z.email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Repeat your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const postVisibilities = ["public", "private"] as const;

export const createPostSchema = z.object({
  content: z.string().trim().max(5000, "Post is too long"),
  imageUrl: z.url().optional().or(z.literal("")),
  visibility: z.enum(postVisibilities),
});
export type CreatePostInput = z.infer<typeof createPostSchema>;

export const userSearchSchema = z.object({
  q: z.string().trim().min(1, "Search query is required").max(100, "Search query is too long"),
});
export type UserSearchInput = z.infer<typeof userSearchSchema>;

export const createCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(2000, "Comment is too long"),
});
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
