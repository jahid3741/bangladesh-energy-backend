import { Request, Response, NextFunction } from 'express';
import { BrandService } from '../services/brandService';
import { sendResponse } from '../helpers/apiResponse';

export class BrandController {
  private brandService = new BrandService();

  getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const brands = await this.brandService.getAllBrands();
      sendResponse({
        res,
        statusCode: 200,
        message: 'Brands fetched successfully',
        data: brands,
      });
    } catch (error) {
      next(error);
    }
  };

  getBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { slug } = req.params;
      const brand = await this.brandService.getBrandBySlug(slug);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Brand fetched successfully',
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const brand = await this.brandService.createBrand(req.body);
      sendResponse({
        res,
        statusCode: 201,
        message: 'Brand created successfully',
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const brand = await this.brandService.updateBrand(id, req.body);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Brand updated successfully',
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const brand = await this.brandService.deleteBrand(id);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Brand deleted successfully',
        data: brand,
      });
    } catch (error) {
      next(error);
    }
  };
}
