import { Types } from 'mongoose';
import { ReviewRepository } from '../repositories/reviewRepository';
import { ProductRepository } from '../repositories/productRepository';
import { User } from '../models/userModel';
import { IReview } from '../models/reviewModel';
import { NotFoundError, ConflictError, BadRequestError } from '../errors/appError';

export class ReviewService {
  private reviewRepository = new ReviewRepository();
  private productRepository = new ProductRepository();

  async getReviewsForProduct(productId: string): Promise<IReview[]> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new NotFoundError(`Product with ID '${productId}' not found`);
    }
    return this.reviewRepository.findByProductId(productId);
  }

  async createReview(data: {
    product: string;
    userId: string;
    rating: number;
    comment: string;
  }): Promise<IReview> {
    const product = await this.productRepository.findById(data.product);
    if (!product) {
      throw new BadRequestError(`Product with ID '${data.product}' does not exist`);
    }

    const user = await User.findById(data.userId);
    if (!user) {
      throw new BadRequestError(`User with ID '${data.userId}' does not exist`);
    }

    const existingReview = await this.reviewRepository.findByProductAndUser(
      data.product,
      data.userId,
    );
    if (existingReview) {
      throw new ConflictError('You have already submitted a review for this product');
    }

    return this.reviewRepository.create({
      product: new Types.ObjectId(data.product),
      user: new Types.ObjectId(data.userId),
      rating: data.rating,
      comment: data.comment,
    });
  }

  async updateReview(
    id: string,
    data: {
      rating?: number;
      comment?: string;
    },
  ): Promise<IReview> {
    const review = await this.reviewRepository.findById(id);
    if (!review) {
      throw new NotFoundError(`Review with ID '${id}' not found`);
    }

    return this.reviewRepository.update(review, data);
  }

  async deleteReview(id: string): Promise<IReview> {
    const review = await this.reviewRepository.findById(id);
    if (!review) {
      throw new NotFoundError(`Review with ID '${id}' not found`);
    }

    await this.reviewRepository.delete(id);
    return review;
  }
}
