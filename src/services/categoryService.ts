import { CategoryRepository } from '../repositories/categoryRepository';
import { ICategory } from '../models/categoryModel';
import { NotFoundError, ConflictError } from '../errors/appError';

const slugify = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
};

export class CategoryService {
  private categoryRepository = new CategoryRepository();

  async getAllCategories(): Promise<ICategory[]> {
    return this.categoryRepository.findAll();
  }

  async getCategoryBySlug(slug: string): Promise<ICategory> {
    const category = await this.categoryRepository.findBySlug(slug);
    if (!category) {
      throw new NotFoundError(`Category with slug '${slug}' not found`);
    }
    return category;
  }

  async createCategory(data: { name: string; slug?: string; image?: string }): Promise<ICategory> {
    const existingName = await this.categoryRepository.findByName(data.name);
    if (existingName) {
      throw new ConflictError(`Category with name '${data.name}' already exists`);
    }

    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.name);
    const existingSlug = await this.categoryRepository.findBySlug(finalSlug);
    if (existingSlug) {
      throw new ConflictError(`Category with slug '${finalSlug}' already exists`);
    }

    return this.categoryRepository.create({
      name: data.name,
      slug: finalSlug,
      image: data.image,
    });
  }

  async updateCategory(
    id: string,
    data: { name?: string; slug?: string; image?: string },
  ): Promise<ICategory> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError(`Category with ID '${id}' not found`);
    }

    const updates: Partial<ICategory> = { ...data };

    if (data.name && data.name.toLowerCase() !== category.name.toLowerCase()) {
      const existingName = await this.categoryRepository.findByName(data.name);
      if (existingName) {
        throw new ConflictError(`Category with name '${data.name}' already exists`);
      }
      if (!data.slug) {
        updates.slug = slugify(data.name);
      }
    }

    if (data.slug) {
      updates.slug = slugify(data.slug);
    }

    if (updates.slug && updates.slug !== category.slug) {
      const existingSlug = await this.categoryRepository.findBySlug(updates.slug);
      if (existingSlug) {
        throw new ConflictError(`Category with slug '${updates.slug}' already exists`);
      }
    }

    const updated = await this.categoryRepository.update(id, updates);
    if (!updated) {
      throw new NotFoundError(`Category with ID '${id}' not found during update`);
    }
    return updated;
  }

  async deleteCategory(id: string): Promise<ICategory> {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError(`Category with ID '${id}' not found`);
    }
    await this.categoryRepository.delete(id);
    return category;
  }
}
