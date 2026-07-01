import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { requireAuth, requireRole } from '../middlewares/authMiddleware';

const router = Router();
const controller = new DashboardController();

router.get('/overview', requireAuth, controller.getOverview);
router.get('/admin', requireAuth, requireRole('admin'), controller.getAdmin);
router.get('/manager', requireAuth, requireRole('manager'), controller.getManager);
router.get('/user', requireAuth, requireRole('user'), controller.getUser);

export default router;
