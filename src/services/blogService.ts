import { Types } from 'mongoose';
import { BlogRepository } from '../repositories/blogRepository';
import { User } from '../models/userModel';
import { IBlog } from '../models/blogModel';
import { NotFoundError, ConflictError, BadRequestError } from '../errors/appError';

const slugify = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
};

const calculateReadTime = (content: string): number => {
  const wordsPerMinute = 200;
  const wordCount = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
};

interface GetBlogsQueryParams {
  page: number;
  limit: number;
  search?: string;
  tags?: string | string[];
  sortBy: 'newest' | 'oldest';
}

export class BlogService {
  private blogRepository = new BlogRepository();

  async getBlogs(params: GetBlogsQueryParams) {
    const { page, limit, search, tags, sortBy } = params;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    if (tags) {
      const tagsArray = Array.isArray(tags) ? tags : [tags];
      filter.tags = { $in: tagsArray };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let sort: any = { createdAt: -1 };
    if (sortBy === 'oldest') {
      sort = { createdAt: 1 };
    }

    const skip = (page - 1) * limit;

    const blogs = await this.blogRepository.findAll(filter, sort, skip, limit);
    const total = await this.blogRepository.count(filter);
    const totalPages = Math.ceil(total / limit);

    return {
      blogs,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getBlogBySlug(slug: string): Promise<IBlog> {
    const blog = await this.blogRepository.findBySlug(slug);
    if (!blog) {
      throw new NotFoundError(`Blog with slug '${slug}' not found`);
    }
    return blog;
  }

  async createBlog(data: {
    title: string;
    slug?: string;
    content: string;
    authorId: string;
    image?: string;
    tags?: string[];
  }): Promise<IBlog> {
    const author = await User.findById(data.authorId);
    if (!author) {
      throw new BadRequestError(`Author with ID '${data.authorId}' does not exist`);
    }

    const existingTitle = await this.blogRepository.findByTitle(data.title);
    if (existingTitle) {
      throw new ConflictError(`Blog with title '${data.title}' already exists`);
    }

    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.title);
    const existingSlug = await this.blogRepository.findBySlug(finalSlug);
    if (existingSlug) {
      throw new ConflictError(`Blog with slug '${finalSlug}' already exists`);
    }

    const readTime = calculateReadTime(data.content);

    return this.blogRepository.create({
      title: data.title,
      slug: finalSlug,
      content: data.content,
      author: new Types.ObjectId(data.authorId),
      image: data.image,
      tags: data.tags || [],
      readTime,
    });
  }

  async updateBlog(
    id: string,
    data: {
      title?: string;
      slug?: string;
      content?: string;
      authorId?: string;
      image?: string;
      tags?: string[];
    },
  ): Promise<IBlog> {
    const blog = await this.blogRepository.findById(id);
    if (!blog) {
      throw new NotFoundError(`Blog with ID '${id}' not found`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updates: any = { ...data };

    if (data.authorId) {
      const author = await User.findById(data.authorId);
      if (!author) {
        throw new BadRequestError(`Author with ID '${data.authorId}' does not exist`);
      }
      updates.author = new Types.ObjectId(data.authorId);
    }

    if (data.title && data.title.toLowerCase() !== blog.title.toLowerCase()) {
      const existingTitle = await this.blogRepository.findByTitle(data.title);
      if (existingTitle) {
        throw new ConflictError(`Blog with title '${data.title}' already exists`);
      }
      if (!data.slug) {
        updates.slug = slugify(data.title);
      }
    }

    if (data.slug) {
      updates.slug = slugify(data.slug);
    }

    if (updates.slug && updates.slug !== blog.slug) {
      const existingSlug = await this.blogRepository.findBySlug(updates.slug);
      if (existingSlug) {
        throw new ConflictError(`Blog with slug '${updates.slug}' already exists`);
      }
    }

    if (data.content) {
      updates.readTime = calculateReadTime(data.content);
    }

    const updated = await this.blogRepository.update(id, updates);
    if (!updated) {
      throw new NotFoundError(`Blog with ID '${id}' not found during update`);
    }
    return updated;
  }

  async deleteBlog(id: string): Promise<IBlog> {
    const blog = await this.blogRepository.findById(id);
    if (!blog) {
      throw new NotFoundError(`Blog with ID '${id}' not found`);
    }
    await this.blogRepository.delete(id);
    return blog;
  }
}
