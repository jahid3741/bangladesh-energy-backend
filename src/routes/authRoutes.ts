import { Router } from 'express';
import { AuthController } from '../controllers/authController';

const router = Router();
const controller = new AuthController();

router.post('/webhook', controller.handleClerkWebhook);

export default router;
