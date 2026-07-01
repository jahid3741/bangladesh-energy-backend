import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/productService';
import { sendResponse } from '../helpers/apiResponse';

export class ProductController {
  private productService = new ProductService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const queryParams = req.query as any;
      const { products, meta } = await this.productService.getProducts(queryParams);

      sendResponse({
        res,
        statusCode: 200,
        message: 'Products fetched successfully',
        data: products,
        meta,
      });
    } catch (error) {
      next(error);
    }
  };

  getBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { slug } = req.params;
      const product = await this.productService.getProductBySlug(slug);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Product fetched successfully',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const product = await this.productService.createProduct(req.body);
      sendResponse({
        res,
        statusCode: 201,
        message: 'Product created successfully',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const product = await this.productService.updateProduct(id, req.body);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Product updated successfully',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const product = await this.productService.deleteProduct(id);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Product deleted successfully',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };
}
