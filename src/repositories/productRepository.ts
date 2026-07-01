import { Product, IProduct } from '../models/productModel';

export class ProductRepository {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async findAll(filter: any, sort: any, skip: number, limit: number): Promise<IProduct[]> {
    return Product.find(filter)
      .populate('category')
      .populate('brand')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async count(filter: any): Promise<number> {
    return Product.countDocuments(filter);
  }

  async findById(id: string): Promise<IProduct | null> {
    return Product.findById(id).populate('category').populate('brand');
  }

  async findBySlug(slug: string): Promise<IProduct | null> {
    return Product.findOne({ slug }).populate('category').populate('brand');
  }

  async findByTitle(title: string): Promise<IProduct | null> {
    return Product.findOne({ title: { $regex: new RegExp(`^${title}$`, 'i') } });
  }

  async create(data: Partial<IProduct>): Promise<IProduct> {
    const product = await Product.create(data);
    return product.populate('category brand');
  }

  async update(id: string, data: Partial<IProduct>): Promise<IProduct | null> {
    return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate(
      'category brand',
    );
  }

  async delete(id: string): Promise<IProduct | null> {
    return Product.findByIdAndDelete(id);
  }
}
