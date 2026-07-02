import { Request, Response, NextFunction } from 'express';
import { AiService } from '../services/aiService';
import { sendResponse } from '../helpers/apiResponse';

export class AiController {
  private aiService = new AiService();

  recommend = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, propertyType, monthlyElectricityBill, primaryGoal } = req.body;
      const recommendation = await this.aiService.getRecommendation(userId, {
        propertyType,
        monthlyElectricityBill,
        primaryGoal,
      });

      sendResponse({
        res,
        statusCode: 200,
        message: 'Energy recommendation generated successfully',
        data: recommendation,
      });
    } catch (error) {
      next(error);
    }
  };

  generateDescription = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, productName, category, brand, specifications } = req.body;
      const result = await this.aiService.generateDescription(userId, {
        productName,
        category,
        brand,
        specifications,
      });

      sendResponse({
        res,
        statusCode: 200,
        message: 'Product description generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  generateProductDescription = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { productName, category, brand, price, keyFeatures, targetAudience } = req.body;
      const userId = req.user?._id?.toString() || req.body.userId;

      const result = await this.aiService.generateProductDescription(userId, {
        productName,
        category,
        brand,
        price,
        keyFeatures,
        targetAudience,
      });

      sendResponse({
        res,
        statusCode: 200,
        message: 'Product description generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      const history = await this.aiService.getUserHistory(userId);
      sendResponse({
        res,
        statusCode: 200,
        message: 'AI recommendation history retrieved successfully',
        data: history,
      });
    } catch (error) {
      next(error);
    }
  };
}
