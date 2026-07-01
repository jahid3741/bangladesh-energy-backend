import { Request, Response, NextFunction } from 'express';
import { ReviewService } from '../services/reviewService';
import { sendResponse } from '../helpers/apiResponse';

export class ReviewController {
  private reviewService = new ReviewService();

  getByProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { productId } = req.params;
      const reviews = await this.reviewService.getReviewsForProduct(productId);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Reviews fetched successfully',
        data: reviews,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const review = await this.reviewService.createReview(req.body);
      sendResponse({
        res,
        statusCode: 201,
        message: 'Review created successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const review = await this.reviewService.updateReview(id, req.body);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Review updated successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const review = await this.reviewService.deleteReview(id);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Review deleted successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };
}
