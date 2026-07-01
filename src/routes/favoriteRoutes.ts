import { Router } from 'express';
import { FavoriteController } from '../controllers/favoriteController';
import { validateRequest } from '../middlewares/validateRequest';
import {
  getFavoritesSchema,
  toggleFavoriteSchema,
  deleteFavoriteSchema,
} from '../validators/favoriteValidator';

const router = Router();
const controller = new FavoriteController();

router.get('/:userId', validateRequest(getFavoritesSchema), controller.get);
router.post('/toggle', validateRequest(toggleFavoriteSchema), controller.toggle);
router.delete('/:userId/:productId', validateRequest(deleteFavoriteSchema), controller.delete);

export default router;
