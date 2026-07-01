import { Request, Response, NextFunction } from 'express';
import { BlogService } from '../services/blogService';
import { sendResponse } from '../helpers/apiResponse';

export class BlogController {
  private blogService = new BlogService();

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const queryParams = req.query as any;
      const { blogs, meta } = await this.blogService.getBlogs(queryParams);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Blogs fetched successfully',
        data: blogs,
        meta,
      });
    } catch (error) {
      next(error);
    }
  };

  getBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { slug } = req.params;
      const blog = await this.blogService.getBlogBySlug(slug);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Blog fetched successfully',
        data: blog,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const blog = await this.blogService.createBlog(req.body);
      sendResponse({
        res,
        statusCode: 201,
        message: 'Blog created successfully',
        data: blog,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const blog = await this.blogService.updateBlog(id, req.body);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Blog updated successfully',
        data: blog,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const blog = await this.blogService.deleteBlog(id);
      sendResponse({
        res,
        statusCode: 200,
        message: 'Blog deleted successfully',
        data: blog,
      });
    } catch (error) {
      next(error);
    }
  };
}
