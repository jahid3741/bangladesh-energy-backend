import { Brand, IBrand } from '../models/brandModel';

export class BrandRepository {
  async findAll(): Promise<IBrand[]> {
    return Brand.find().sort({ name: 1 });
  }

  async findById(id: string): Promise<IBrand | null> {
    return Brand.findById(id);
  }

  async findBySlug(slug: string): Promise<IBrand | null> {
    return Brand.findOne({ slug });
  }

  async findByName(name: string): Promise<IBrand | null> {
    return Brand.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
  }

  async create(data: Partial<IBrand>): Promise<IBrand> {
    return Brand.create(data);
  }

  async update(id: string, data: Partial<IBrand>): Promise<IBrand | null> {
    return Brand.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<IBrand | null> {
    return Brand.findByIdAndDelete(id);
  }
}
