import { Review, IReview } from '../models/reviewModel';

export class ReviewRepository {
  async findByProductId(productId: string): Promise<IReview[]> {
    return Review.find({ product: productId })
      .populate('user', 'fullName imageUrl email')
      .sort({ createdAt: -1 });
  }

  async findById(id: string): Promise<IReview | null> {
    return Review.findById(id);
  }

  async findByProductAndUser(productId: string, userId: string): Promise<IReview | null> {
    return Review.findOne({ product: productId, user: userId });
  }

  async create(data: Partial<IReview>): Promise<IReview> {
    const review = await Review.create(data);
    return review.populate('user', 'fullName imageUrl email');
  }

  async update(review: IReview, data: Partial<IReview>): Promise<IReview> {
    if (data.rating !== undefined) review.rating = data.rating;
    if (data.comment !== undefined) review.comment = data.comment;
    await review.save();
    return review.populate('user', 'fullName imageUrl email');
  }

  async delete(id: string): Promise<IReview | null> {
    return Review.findByIdAndDelete(id);
  }
}
