import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const getFavoritesSchema = z.object({
  params: z.object({
    userId: z
      .string({ required_error: 'User ID is required' })
      .regex(objectIdRegex, 'Invalid User ID format'),
  }),
});

export const toggleFavoriteSchema = z.object({
  body: z.object({
    userId: z
      .string({ required_error: 'User ID is required' })
      .regex(objectIdRegex, 'Invalid User ID format'),
    productId: z
      .string({ required_error: 'Product ID is required' })
      .regex(objectIdRegex, 'Invalid Product ID format'),
  }),
});

export const deleteFavoriteSchema = z.object({
  params: z.object({
    userId: z
      .string({ required_error: 'User ID is required' })
      .regex(objectIdRegex, 'Invalid User ID format'),
    productId: z
      .string({ required_error: 'Product ID is required' })
      .regex(objectIdRegex, 'Invalid Product ID format'),
  }),
});

export type GetFavoritesInput = z.infer<typeof getFavoritesSchema>;
export type ToggleFavoriteInput = z.infer<typeof toggleFavoriteSchema>;
export type DeleteFavoriteInput = z.infer<typeof deleteFavoriteSchema>;
