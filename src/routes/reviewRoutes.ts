import { Router } from 'express';
import { ReviewController } from '../controllers/reviewController';
import { validateRequest } from '../middlewares/validateRequest';
import { createReviewSchema, updateReviewSchema } from '../validators/reviewValidator';

const router = Router();
const controller = new ReviewController();

router.get('/product/:productId', controller.getByProduct);
router.post('/', validateRequest(createReviewSchema), controller.create);
router.put('/:id', validateRequest(updateReviewSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
