import { Request, Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboardService';
import { sendResponse } from '../helpers/apiResponse';
import { UnauthorizedError } from '../errors/appError';

export class DashboardController {
  private dashboardService = new DashboardService();

  getOverview = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.dashboardService.getOverviewStats();
      sendResponse({
        res,
        statusCode: 200,
        message: 'Overview analytics fetched successfully',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  getAdmin = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.dashboardService.getAdminStats();
      sendResponse({
        res,
        statusCode: 200,
        message: 'Admin dashboard analytics fetched successfully',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  getManager = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.dashboardService.getManagerStats();
      sendResponse({
        res,
        statusCode: 200,
        message: 'Manager dashboard analytics fetched successfully',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  getUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      const stats = await this.dashboardService.getUserStats(req.user._id.toString());
      sendResponse({
        res,
        statusCode: 200,
        message: 'User personal dashboard statistics fetched successfully',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };
}
