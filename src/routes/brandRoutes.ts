import { Router } from 'express';
import { BrandController } from '../controllers/brandController';
import { validateRequest } from '../middlewares/validateRequest';
import { createBrandSchema, updateBrandSchema } from '../validators/brandValidator';

const router = Router();
const controller = new BrandController();

router.get('/', controller.getAll);
router.get('/:slug', controller.getBySlug);
router.post('/', validateRequest(createBrandSchema), controller.create);
router.put('/:id', validateRequest(updateBrandSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
