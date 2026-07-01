import { Favorite, IFavorite } from '../models/favoriteModel';
import { Types } from 'mongoose';

export class FavoriteRepository {
  async findByUser(userId: string): Promise<IFavorite[]> {
    return Favorite.find({ user: userId }).populate({
      path: 'product',
      populate: [
        { path: 'category', select: 'name slug' },
        { path: 'brand', select: 'name slug' },
      ],
    });
  }

  async findOne(userId: string, productId: string): Promise<IFavorite | null> {
    return Favorite.findOne({ user: userId, product: productId });
  }

  async create(userId: string, productId: string): Promise<IFavorite> {
    const favorite = await Favorite.create({
      user: new Types.ObjectId(userId),
      product: new Types.ObjectId(productId),
    });
    return favorite.populate({
      path: 'product',
      populate: [
        { path: 'category', select: 'name slug' },
        { path: 'brand', select: 'name slug' },
      ],
    });
  }

  async delete(userId: string, productId: string): Promise<IFavorite | null> {
    return Favorite.findOneAndDelete({ user: userId, product: productId });
  }
}
