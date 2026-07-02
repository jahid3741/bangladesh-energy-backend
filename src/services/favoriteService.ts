import { FavoriteRepository } from '../repositories/favoriteRepository';
import { ProductRepository } from '../repositories/productRepository';
import { User, IUser } from '../models/userModel';
import { IFavorite } from '../models/favoriteModel';
import { NotFoundError, BadRequestError } from '../errors/appError';
import { Types } from 'mongoose';

export class FavoriteService {
  private favoriteRepository = new FavoriteRepository();
  private productRepository = new ProductRepository();

  private async resolveUser(idOrClerkId: string): Promise<IUser> {
    let user: IUser | null = null;
    if (Types.ObjectId.isValid(idOrClerkId)) {
      user = await User.findById(idOrClerkId);
    }
    if (!user) {
      user = await User.findOne({ clerkId: idOrClerkId });
    }
    if (!user) {
      throw new NotFoundError(`User with ID/ClerkID '${idOrClerkId}' not found`);
    }
    return user;
  }

  async getUserFavorites(userId: string): Promise<IFavorite[]> {
    const user = await this.resolveUser(userId);
    return this.favoriteRepository.findByUser(user._id.toString());
  }

  async toggleFavorite(
    userId: string,
    productId: string,
  ): Promise<{ toggled: 'added' | 'removed'; favorite: IFavorite | null }> {
    const user = await this.resolveUser(userId);

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new BadRequestError(`Product with ID '${productId}' does not exist`);
    }

    const resolvedUserId = user._id.toString();
    const existing = await this.favoriteRepository.findOne(resolvedUserId, productId);
    if (existing) {
      await this.favoriteRepository.delete(resolvedUserId, productId);
      return { toggled: 'removed', favorite: null };
    }

    const favorite = await this.favoriteRepository.create(resolvedUserId, productId);
    return { toggled: 'added', favorite };
  }

  async removeFavorite(userId: string, productId: string): Promise<IFavorite> {
    const user = await this.resolveUser(userId);

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new BadRequestError(`Product with ID '${productId}' does not exist`);
    }

    const resolvedUserId = user._id.toString();
    const existing = await this.favoriteRepository.findOne(resolvedUserId, productId);
    if (!existing) {
      throw new NotFoundError('Product is not in your favorites list');
    }

    await this.favoriteRepository.delete(resolvedUserId, productId);
    return existing;
  }
}
