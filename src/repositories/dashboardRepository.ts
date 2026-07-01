import { Product } from '../models/productModel';
import { Category } from '../models/categoryModel';
import { Brand } from '../models/brandModel';
import { Blog } from '../models/blogModel';
import { Review } from '../models/reviewModel';
import { Favorite } from '../models/favoriteModel';
import { AiHistory } from '../models/aiHistoryModel';
import { User } from '../models/userModel';
import { Types } from 'mongoose';

export class DashboardRepository {
  async getOverviewCounts() {
    const [products, categories, brands, blogs, reviews, favorites, aiRequests, users] =
      await Promise.all([
        Product.countDocuments(),
        Category.countDocuments(),
        Brand.countDocuments(),
        Blog.countDocuments(),
        Review.countDocuments(),
        Favorite.countDocuments(),
        AiHistory.countDocuments(),
        User.countDocuments(),
      ]);

    return {
      products,
      categories,
      brands,
      blogs,
      reviews,
      favorites,
      aiRequests,
      users,
    };
  }

  async getProductsByCategory() {
    return Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      { $unwind: '$categoryInfo' },
      {
        $project: {
          _id: 0,
          category: '$categoryInfo.name',
          count: 1,
        },
      },
    ]);
  }

  async getProductsByBrand() {
    return Product.aggregate([
      {
        $group: {
          _id: '$brand',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'brands',
          localField: '_id',
          foreignField: '_id',
          as: 'brandInfo',
        },
      },
      { $unwind: '$brandInfo' },
      {
        $project: {
          _id: 0,
          brand: '$brandInfo.name',
          count: 1,
        },
      },
    ]);
  }

  async getReviewsPerMonth() {
    return Review.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  async getBlogsPerMonth() {
    return Blog.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  async getAiUsagePerMonth() {
    return AiHistory.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  async getUserGrowthPerMonth() {
    return User.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  async getUserPersonalCounts(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const [favorites, reviews, aiRequests] = await Promise.all([
      Favorite.countDocuments({ user: userObjectId }),
      Review.countDocuments({ user: userObjectId }),
      AiHistory.countDocuments({ user: userObjectId }),
    ]);

    return {
      favorites,
      reviews,
      aiRequests,
    };
  }

  async getUserReviewsPerMonth(userId: string) {
    return Review.aggregate([
      { $match: { user: new Types.ObjectId(userId) } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  async getUserAiUsagePerMonth(userId: string) {
    return AiHistory.aggregate([
      { $match: { user: new Types.ObjectId(userId) } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }
}
