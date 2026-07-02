import { Router } from 'express';
import { AiController } from '../controllers/aiController';
import { validateRequest } from '../middlewares/validateRequest';
import {
  getRecommendationSchema,
  generateDescriptionSchema,
  getAiHistorySchema,
  generateProductDescriptionSchema,
} from '../validators/aiValidator';

const router = Router();
const controller = new AiController();

router.post('/recommend', validateRequest(getRecommendationSchema), controller.recommend);
router.post(
  '/generate-description',
  validateRequest(generateDescriptionSchema),
  controller.generateDescription,
);
router.post(
  '/product-description',
  validateRequest(generateProductDescriptionSchema),
  controller.generateProductDescription,
);
router.get('/history/:userId', validateRequest(getAiHistorySchema), controller.getHistory);

export default router;
