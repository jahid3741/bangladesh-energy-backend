import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createBrandSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Brand name is required',
      })
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name cannot exceed 50 characters')
      .trim(),
    slug: z
      .string()
      .regex(slugRegex, {
        message: 'Slug must contain only lowercase alphanumeric characters and dashes',
      })
      .optional(),
    logo: z.string().url('Logo must be a valid URL').optional().or(z.literal('')),
  }),
});

export const updateBrandSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name cannot exceed 50 characters')
      .trim()
      .optional(),
    slug: z
      .string()
      .regex(slugRegex, {
        message: 'Slug must contain only lowercase alphanumeric characters and dashes',
      })
      .optional(),
    logo: z.string().url('Logo must be a valid URL').optional().or(z.literal('')),
  }),
});

export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
