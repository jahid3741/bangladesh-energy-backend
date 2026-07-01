import { Request, Response, NextFunction } from 'express';
import { CategoryService } from '../services/categoryService';
import { sendResponse } from '../helpers/apiResponse';

export class CategoryController {
  private categoryService = new CategoryService();

  getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.categoryService.getAllCategories();
      sendResponse({
        res,
        statusCode: 200,
        message: 'Categories fetched successfully',
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  };

  getBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { slug } = req.params;
      const category = await this.categoryService.getCategoryBySlug(slug);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Category fetched successfully',
        data: category,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const category = await this.categoryService.createCategory(req.body);
      sendResponse({
        res,
        statusCode: 201,
        message: 'Category created successfully',
        data: category,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const category = await this.categoryService.updateCategory(id, req.body);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Category updated successfully',
        data: category,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const category = await this.categoryService.deleteCategory(id);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Category deleted successfully',
        data: category,
      });
    } catch (error) {
      next(error);
    }
  };
}
