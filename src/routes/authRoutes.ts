import { Router } from 'express';
import { AuthController } from '../controllers/authController';

const router = Router();
const controller = new AuthController();

router.post('/webhook', (req, res, next) => {
  console.log('✅ Clerk webhook reached');
  next();
}, controller.handleClerkWebhook);

export default router;
