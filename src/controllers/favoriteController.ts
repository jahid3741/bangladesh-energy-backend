import { Request, Response, NextFunction } from 'express';
import { FavoriteService } from '../services/favoriteService';
import { sendResponse } from '../helpers/apiResponse';
import { ForbiddenError, UnauthorizedError } from '../errors/appError';

export class FavoriteController {
  private favoriteService = new FavoriteService();

  private checkOwnership(req: Request, userId: string): void {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    const currentUserId = req.user._id.toString();
    const currentClerkId = req.user.clerkId;
    if (userId !== currentUserId && userId !== currentClerkId) {
      throw new ForbiddenError("You do not have permission to access other users' favorites");
    }
  }

  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
      this.checkOwnership(req, userId);

      const favorites = await this.favoriteService.getUserFavorites(userId);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Favorites fetched successfully',
        data: favorites,
      });
    } catch (error) {
      next(error);
    }
  };

  toggle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, productId } = req.body;
      this.checkOwnership(req, userId);

      const result = await this.favoriteService.toggleFavorite(userId, productId);

      const message =
        result.toggled === 'added'
          ? 'Product added to favorites successfully'
          : 'Product removed from favorites successfully';

      sendResponse({
        res,
        statusCode: 200,
        message,
        data: result.favorite || {},
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId, productId } = req.params;
      this.checkOwnership(req, userId);

      const favorite = await this.favoriteService.removeFavorite(userId, productId);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Product removed from favorites successfully',
        data: favorite,
      });
    } catch (error) {
      next(error);
    }
  };
}
