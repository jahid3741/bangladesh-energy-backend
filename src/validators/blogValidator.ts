import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createBlogSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Blog title is required' })
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title cannot exceed 100 characters')
      .trim(),
    slug: z.string().regex(slugRegex, 'Invalid slug format').optional(),
    content: z
      .string({ required_error: 'Blog content is required' })
      .min(20, 'Content must be at least 20 characters')
      .trim(),
    authorId: z
      .string({ required_error: 'Author ID is required' })
      .regex(objectIdRegex, 'Invalid Author ID format'),
    image: z.string().url('Image must be a valid URL').optional().or(z.literal('')),
    tags: z.array(z.string()).optional(),
  }),
});

export const updateBlogSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .max(100, 'Title cannot exceed 100 characters')
      .trim()
      .optional(),
    slug: z.string().regex(slugRegex, 'Invalid slug format').optional(),
    content: z.string().min(20, 'Content must be at least 20 characters').trim().optional(),
    authorId: z.string().regex(objectIdRegex, 'Invalid Author ID format').optional(),
    image: z.string().url('Image must be a valid URL').optional().or(z.literal('')),
    tags: z.array(z.string()).optional(),
  }),
});

export const listBlogsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12),
    search: z.string().optional(),
    tags: z.union([z.string(), z.array(z.string())]).optional(),
    sortBy: z.enum(['newest', 'oldest']).default('newest'),
  }),
});

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>;
export type ListBlogsQueryInput = z.infer<typeof listBlogsQuerySchema>;
