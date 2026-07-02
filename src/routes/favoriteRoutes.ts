import { Router } from 'express';
import { FavoriteController } from '../controllers/favoriteController';
import { validateRequest } from '../middlewares/validateRequest';
import {
  getFavoritesSchema,
  toggleFavoriteSchema,
  deleteFavoriteSchema,
} from '../validators/favoriteValidator';

import { requireAuth } from '../middlewares/authMiddleware';

const router = Router();
const controller = new FavoriteController();

router.get('/:userId', requireAuth, validateRequest(getFavoritesSchema), controller.get);
router.post('/toggle', requireAuth, validateRequest(toggleFavoriteSchema), controller.toggle);
router.delete(
  '/:userId/:productId',
  requireAuth,
  validateRequest(deleteFavoriteSchema),
  controller.delete,
);

export default router;
