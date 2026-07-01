import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createProductSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Product title is required' })
      .min(2, 'Title must be at least 2 characters')
      .max(100, 'Title cannot exceed 100 characters')
      .trim(),
    slug: z.string().regex(slugRegex, 'Invalid slug format').optional(),
    description: z
      .string({ required_error: 'Product description is required' })
      .min(10, 'Description must be at least 10 characters')
      .trim(),
    price: z.number({ required_error: 'Price is required' }).min(0, 'Price cannot be negative'),
    stock: z
      .number({ required_error: 'Stock is required' })
      .int('Stock must be an integer')
      .min(0, 'Stock cannot be negative'),
    category: z
      .string({ required_error: 'Category ID is required' })
      .regex(objectIdRegex, 'Invalid Category ID format'),
    brand: z
      .string({ required_error: 'Brand ID is required' })
      .regex(objectIdRegex, 'Invalid Brand ID format'),
    specifications: z.record(z.string()).optional(),
    images: z.array(z.string().url('Image must be a valid URL')).optional(),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(2, 'Title must be at least 2 characters')
      .max(100, 'Title cannot exceed 100 characters')
      .trim()
      .optional(),
    slug: z.string().regex(slugRegex, 'Invalid slug format').optional(),
    description: z.string().min(10, 'Description must be at least 10 characters').trim().optional(),
    price: z.number().min(0, 'Price cannot be negative').optional(),
    stock: z.number().int('Stock must be an integer').min(0, 'Stock cannot be negative').optional(),
    category: z.string().regex(objectIdRegex, 'Invalid Category ID format').optional(),
    brand: z.string().regex(objectIdRegex, 'Invalid Brand ID format').optional(),
    specifications: z.record(z.string()).optional(),
    images: z.array(z.string().url('Image must be a valid URL')).optional(),
  }),
});

export const listProductsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12),
    search: z.string().optional(),
    category: z.string().regex(objectIdRegex, 'Invalid Category ID format').optional(),
    brand: z.string().regex(objectIdRegex, 'Invalid Brand ID format').optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    sortBy: z.enum(['price_asc', 'price_desc', 'rating_desc', 'newest']).default('newest'),
  }),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQueryInput = z.infer<typeof listProductsQuerySchema>;
