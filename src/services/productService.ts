import { Types } from 'mongoose';
import { ProductRepository } from '../repositories/productRepository';
import { CategoryRepository } from '../repositories/categoryRepository';
import { BrandRepository } from '../repositories/brandRepository';
import { IProduct } from '../models/productModel';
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

interface GetProductsQueryParams {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sortBy: 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';
}

export class ProductService {
  private productRepository = new ProductRepository();
  private categoryRepository = new CategoryRepository();
  private brandRepository = new BrandRepository();

  async getProducts(params: GetProductsQueryParams) {
    const { page, limit, search, category, brand, minPrice, maxPrice, minRating, sortBy } = params;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    if (category) {
      filter.category = category;
    }

    if (brand) {
      filter.brand = brand;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    if (minRating !== undefined) {
      filter.averageRating = { $gte: minRating };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let sort: any = { createdAt: -1 };
    if (sortBy === 'price_asc') {
      sort = { price: 1 };
    } else if (sortBy === 'price_desc') {
      sort = { price: -1 };
    } else if (sortBy === 'rating_desc') {
      sort = { averageRating: -1 };
    }

    const skip = (page - 1) * limit;

    const products = await this.productRepository.findAll(filter, sort, skip, limit);
    const total = await this.productRepository.count(filter);
    const totalPages = Math.ceil(total / limit);

    return {
      products,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getProductBySlug(slug: string): Promise<IProduct> {
    const product = await this.productRepository.findBySlug(slug);
    if (!product) {
      throw new NotFoundError(`Product with slug '${slug}' not found`);
    }
    return product;
  }

  async createProduct(data: {
    title: string;
    slug?: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    brand: string;
    specifications?: Record<string, string>;
    images?: string[];
  }): Promise<IProduct> {
    // 1. Verify Category exists
    const categoryExists = await this.categoryRepository.findById(data.category);
    if (!categoryExists) {
      throw new BadRequestError(`Category with ID '${data.category}' does not exist`);
    }

    // 2. Verify Brand exists
    const brandExists = await this.brandRepository.findById(data.brand);
    if (!brandExists) {
      throw new BadRequestError(`Brand with ID '${data.brand}' does not exist`);
    }

    // 3. Verify unique title
    const existingTitle = await this.productRepository.findByTitle(data.title);
    if (existingTitle) {
      throw new ConflictError(`Product with title '${data.title}' already exists`);
    }

    // 4. Verify unique slug
    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.title);
    const existingSlug = await this.productRepository.findBySlug(finalSlug);
    if (existingSlug) {
      throw new ConflictError(`Product with slug '${finalSlug}' already exists`);
    }

    return this.productRepository.create({
      ...data,
      category: new Types.ObjectId(data.category),
      brand: new Types.ObjectId(data.brand),
      slug: finalSlug,
    });
  }

  async updateProduct(
    id: string,
    data: {
      title?: string;
      slug?: string;
      description?: string;
      price?: number;
      stock?: number;
      category?: string;
      brand?: string;
      specifications?: Record<string, string>;
      images?: string[];
    },
  ): Promise<IProduct> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError(`Product with ID '${id}' not found`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updates: any = { ...data };

    if (data.category) {
      const categoryExists = await this.categoryRepository.findById(data.category);
      if (!categoryExists) {
        throw new BadRequestError(`Category with ID '${data.category}' does not exist`);
      }
      updates.category = new Types.ObjectId(data.category);
    }

    if (data.brand) {
      const brandExists = await this.brandRepository.findById(data.brand);
      if (!brandExists) {
        throw new BadRequestError(`Brand with ID '${data.brand}' does not exist`);
      }
      updates.brand = new Types.ObjectId(data.brand);
    }

    if (data.title && data.title.toLowerCase() !== product.title.toLowerCase()) {
      const existingTitle = await this.productRepository.findByTitle(data.title);
      if (existingTitle) {
        throw new ConflictError(`Product with title '${data.title}' already exists`);
      }
      if (!data.slug) {
        updates.slug = slugify(data.title);
      }
    }

    if (data.slug) {
      updates.slug = slugify(data.slug);
    }

    if (updates.slug && updates.slug !== product.slug) {
      const existingSlug = await this.productRepository.findBySlug(updates.slug);
      if (existingSlug) {
        throw new ConflictError(`Product with slug '${updates.slug}' already exists`);
      }
    }

    const updated = await this.productRepository.update(id, updates);
    if (!updated) {
      throw new NotFoundError(`Product with ID '${id}' not found during update`);
    }
    return updated;
  }

  async deleteProduct(id: string): Promise<IProduct> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError(`Product with ID '${id}' not found`);
    }
    await this.productRepository.delete(id);
    return product;
  }
}
