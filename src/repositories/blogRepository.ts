import { Blog, IBlog } from '../models/blogModel';

export class BlogRepository {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async findAll(filter: any, sort: any, skip: number, limit: number): Promise<IBlog[]> {
    return Blog.find(filter)
      .populate('author', 'fullName imageUrl email')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async count(filter: any): Promise<number> {
    return Blog.countDocuments(filter);
  }

  async findById(id: string): Promise<IBlog | null> {
    return Blog.findById(id).populate('author', 'fullName imageUrl email');
  }

  async findBySlug(slug: string): Promise<IBlog | null> {
    return Blog.findOne({ slug }).populate('author', 'fullName imageUrl email');
  }

  async findByTitle(title: string): Promise<IBlog | null> {
    return Blog.findOne({ title: { $regex: new RegExp(`^${title}$`, 'i') } });
  }

  async create(data: Partial<IBlog>): Promise<IBlog> {
    const blog = await Blog.create(data);
    return blog.populate('author', 'fullName imageUrl email');
  }

  async update(id: string, data: Partial<IBlog>): Promise<IBlog | null> {
    return Blog.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate(
      'author',
      'fullName imageUrl email',
    );
  }

  async delete(id: string): Promise<IBlog | null> {
    return Blog.findByIdAndDelete(id);
  }
}
