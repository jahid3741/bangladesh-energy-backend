import { Router } from 'express';
import { BlogController } from '../controllers/blogController';
import { validateRequest } from '../middlewares/validateRequest';
import {
  createBlogSchema,
  updateBlogSchema,
  listBlogsQuerySchema,
} from '../validators/blogValidator';

const router = Router();
const controller = new BlogController();

router.get('/', validateRequest(listBlogsQuerySchema), controller.getAll);
router.get('/:slug', controller.getBySlug);
router.post('/', validateRequest(createBlogSchema), controller.create);
router.put('/:id', validateRequest(updateBlogSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
