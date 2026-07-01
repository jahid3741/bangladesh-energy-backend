import { Router } from 'express';
import { ProductController } from '../controllers/productController';
import { validateRequest } from '../middlewares/validateRequest';
import {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} from '../validators/productValidator';

const router = Router();
const controller = new ProductController();

router.get('/', validateRequest(listProductsQuerySchema), controller.getAll);
router.get('/:slug', controller.getBySlug);
router.post('/', validateRequest(createProductSchema), controller.create);
router.put('/:id', validateRequest(updateProductSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
