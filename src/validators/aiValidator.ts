import { z } from 'zod';

export const getRecommendationSchema = z.object({
  body: z.object({
    propertyType: z.enum(
      ['residential', 'commercial', 'agricultural', 'industrial', 'small-business'],
      {
        required_error: 'Property type is required',
      },
    ),
    monthlyElectricityBill: z
      .number({ required_error: 'Monthly electricity bill is required' })
      .min(0, 'Monthly electricity bill cannot be negative'),
    primaryGoal: z.enum(['reduce-bill', 'load-shedding-backup', 'off-grid-independence'], {
      required_error: 'Primary goal is required',
    }),
  }),
});

export const generateDescriptionSchema = z.object({
  body: z.object({
    productName: z
      .string({ required_error: 'Product name is required' })
      .min(2, 'Product name must be at least 2 characters')
      .trim(),
    category: z
      .string({ required_error: 'Category is required' })
      .min(2, 'Category must be at least 2 characters')
      .trim(),
    brand: z
      .string({ required_error: 'Brand is required' })
      .min(2, 'Brand must be at least 2 characters')
      .trim(),
    specifications: z.record(z.string()).optional().default({}),
  }),
});

export type GetRecommendationInput = z.infer<typeof getRecommendationSchema>;
export type GenerateDescriptionInput = z.infer<typeof generateDescriptionSchema>;

export const getAiHistorySchema = z.object({
  params: z.object({
    userId: z
      .string({ required_error: 'User ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, 'Invalid User ID format'),
  }),
});

export const generateProductDescriptionSchema = z.object({
  body: z.object({
    productName: z
      .string({ required_error: 'Product name is required' })
      .min(2, 'Product name must be at least 2 characters')
      .trim(),
    category: z.string().trim().optional(),
    brand: z.string().trim().optional(),
    price: z.string().trim().optional(),
    keyFeatures: z.string().trim().optional(),
    targetAudience: z.string().trim().optional(),
  }),
});

export type GenerateProductDescriptionInput = z.infer<typeof generateProductDescriptionSchema>;
