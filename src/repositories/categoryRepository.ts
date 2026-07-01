import { Category, ICategory } from '../models/categoryModel';

export class CategoryRepository {
  async findAll(): Promise<ICategory[]> {
    return Category.find().sort({ name: 1 });
  }

  async findById(id: string): Promise<ICategory | null> {
    return Category.findById(id);
  }

  async findBySlug(slug: string): Promise<ICategory | null> {
    return Category.findOne({ slug });
  }

  async findByName(name: string): Promise<ICategory | null> {
    return Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
  }

  async create(data: Partial<ICategory>): Promise<ICategory> {
    return Category.create(data);
  }

  async update(id: string, data: Partial<ICategory>): Promise<ICategory | null> {
    return Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<ICategory | null> {
    return Category.findByIdAndDelete(id);
  }
}
