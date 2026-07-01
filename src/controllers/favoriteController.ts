import { Request, Response, NextFunction } from 'express';
import { FavoriteService } from '../services/favoriteService';
import { sendResponse } from '../helpers/apiResponse';

export class FavoriteController {
  private favoriteService = new FavoriteService();

  get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userId } = req.params;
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
