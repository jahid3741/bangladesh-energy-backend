import { FavoriteRepository } from '../repositories/favoriteRepository';
import { ProductRepository } from '../repositories/productRepository';
import { User } from '../models/userModel';
import { IFavorite } from '../models/favoriteModel';
import { NotFoundError, BadRequestError } from '../errors/appError';

export class FavoriteService {
  private favoriteRepository = new FavoriteRepository();
  private productRepository = new ProductRepository();

  async getUserFavorites(userId: string): Promise<IFavorite[]> {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError(`User with ID '${userId}' not found`);
    }
    return this.favoriteRepository.findByUser(userId);
  }

  async toggleFavorite(
    userId: string,
    productId: string,
  ): Promise<{ toggled: 'added' | 'removed'; favorite: IFavorite | null }> {
    const user = await User.findById(userId);
    if (!user) {
      throw new BadRequestError(`User with ID '${userId}' does not exist`);
    }

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new BadRequestError(`Product with ID '${productId}' does not exist`);
    }

    const existing = await this.favoriteRepository.findOne(userId, productId);
    if (existing) {
      await this.favoriteRepository.delete(userId, productId);
      return { toggled: 'removed', favorite: null };
    }

    const favorite = await this.favoriteRepository.create(userId, productId);
    return { toggled: 'added', favorite };
  }

  async removeFavorite(userId: string, productId: string): Promise<IFavorite> {
    const user = await User.findById(userId);
    if (!user) {
      throw new BadRequestError(`User with ID '${userId}' does not exist`);
    }

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new BadRequestError(`Product with ID '${productId}' does not exist`);
    }

    const existing = await this.favoriteRepository.findOne(userId, productId);
    if (!existing) {
      throw new NotFoundError('Product is not in your favorites list');
    }

    await this.favoriteRepository.delete(userId, productId);
    return existing;
  }
}
