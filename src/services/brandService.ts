import { BrandRepository } from '../repositories/brandRepository';
import { IBrand } from '../models/brandModel';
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

export class BrandService {
  private brandRepository = new BrandRepository();

  async getAllBrands(): Promise<IBrand[]> {
    return this.brandRepository.findAll();
  }

  async getBrandBySlug(slug: string): Promise<IBrand> {
    const brand = await this.brandRepository.findBySlug(slug);
    if (!brand) {
      throw new NotFoundError(`Brand with slug '${slug}' not found`);
    }
    return brand;
  }

  async createBrand(data: { name: string; slug?: string; logo?: string }): Promise<IBrand> {
    const existingName = await this.brandRepository.findByName(data.name);
    if (existingName) {
      throw new ConflictError(`Brand with name '${data.name}' already exists`);
    }

    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.name);
    const existingSlug = await this.brandRepository.findBySlug(finalSlug);
    if (existingSlug) {
      throw new ConflictError(`Brand with slug '${finalSlug}' already exists`);
    }

    return this.brandRepository.create({
      name: data.name,
      slug: finalSlug,
      logo: data.logo,
    });
  }

  async updateBrand(
    id: string,
    data: { name?: string; slug?: string; logo?: string },
  ): Promise<IBrand> {
    const brand = await this.brandRepository.findById(id);
    if (!brand) {
      throw new NotFoundError(`Brand with ID '${id}' not found`);
    }

    const updates: Partial<IBrand> = { ...data };

    if (data.name && data.name.toLowerCase() !== brand.name.toLowerCase()) {
      const existingName = await this.brandRepository.findByName(data.name);
      if (existingName) {
        throw new ConflictError(`Brand with name '${data.name}' already exists`);
      }
      if (!data.slug) {
        updates.slug = slugify(data.name);
      }
    }

    if (data.slug) {
      updates.slug = slugify(data.slug);
    }

    if (updates.slug && updates.slug !== brand.slug) {
      const existingSlug = await this.brandRepository.findBySlug(updates.slug);
      if (existingSlug) {
        throw new ConflictError(`Brand with slug '${updates.slug}' already exists`);
      }
    }

    const updated = await this.brandRepository.update(id, updates);
    if (!updated) {
      throw new NotFoundError(`Brand with ID '${id}' not found during update`);
    }
    return updated;
  }

  async deleteBrand(id: string): Promise<IBrand> {
    const brand = await this.brandRepository.findById(id);
    if (!brand) {
      throw new NotFoundError(`Brand with ID '${id}' not found`);
    }
    await this.brandRepository.delete(id);
    return brand;
  }
}
