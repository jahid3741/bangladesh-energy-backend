import { Router } from 'express';
import { CategoryController } from '../controllers/categoryController';
import { validateRequest } from '../middlewares/validateRequest';
import { createCategorySchema, updateCategorySchema } from '../validators/categoryValidator';

const router = Router();
const controller = new CategoryController();

router.get('/', controller.getAll);
router.get('/:slug', controller.getBySlug);
router.post('/', validateRequest(createCategorySchema), controller.create);
router.put('/:id', validateRequest(updateCategorySchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
