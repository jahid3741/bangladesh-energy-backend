import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { connectDatabase } from './connection';
import { User } from '../models/userModel';
import { Category } from '../models/categoryModel';
import { Brand } from '../models/brandModel';
import { Product } from '../models/productModel';
import { Review } from '../models/reviewModel';
import { Blog } from '../models/blogModel';
import { Favorite } from '../models/favoriteModel';
import { AiHistory } from '../models/aiHistoryModel';
import { logger } from '../helpers/logger';

// Helper to load and parse seed files
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const loadSeedFile = (filename: string): any[] => {
  const filePath = path.join(__dirname, 'seeds', filename);
  const rawData = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(rawData);
};

const runSeeder = async () => {
  try {
    logger.info('🌱 [seeder]: Connecting to database...');
    await connectDatabase();
    logger.info('🧹 [seeder]: Starting database purge...');

    // Delete existing documents in all collections
    await User.deleteMany({});
    await Category.deleteMany({});
    await Brand.deleteMany({});
    await Product.deleteMany({});
    await Review.deleteMany({});
    await Blog.deleteMany({});
    await Favorite.deleteMany({});
    await AiHistory.deleteMany({});
    logger.info('🧹 [seeder]: Database purge complete.');

    // Load static arrays from local JSON files
    const usersData = loadSeedFile('users.json');
    const categoriesData = loadSeedFile('categories.json');
    const brandsData = loadSeedFile('brands.json');
    const productsData = loadSeedFile('products.json');
    const reviewsData = loadSeedFile('reviews.json');
    const blogsData = loadSeedFile('blogs.json');
    const favoritesData = loadSeedFile('favorites.json');
    const aiHistoryData = loadSeedFile('aiHistory.json');

    // Insert seeds sequentially to avoid reference checking conflicts
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mappedUsers = usersData.map((u: any) => ({
      _id: u._id,
      clerkId: u.clerkId,
      email: u.email,
      fullName:
        `${u.profile?.firstName || ''} ${u.profile?.lastName || ''}`.trim() || 'Anonymous User',
      imageUrl: u.imageUrl || 'https://images.clerk-cdn.com/placeholder.png',
      role: u.role || 'user',
      profile: u.profile,
    }));

    await User.insertMany(mappedUsers);
    await Category.insertMany(categoriesData);
    await Brand.insertMany(brandsData);

    logger.info('🌱 [seeder]: Seeding Products catalog...');
    await Product.insertMany(productsData);

    logger.info(
      '🌱 [seeder]: Seeding child collections (Reviews, Blogs, Favorites, AI History)...',
    );
    await Review.insertMany(reviewsData);
    await Blog.insertMany(blogsData);
    await Favorite.insertMany(favoritesData);
    await AiHistory.insertMany(aiHistoryData);

    logger.info('🎉 [seeder]: Seeding completed successfully!');
  } catch (error) {
    logger.error('❌ [seeder]: Seeding execution failed:', error);
  } finally {
    await mongoose.connection.close();
    logger.info('🔌 [seeder]: Database connection closed.');
    process.exit(0);
  }
};

runSeeder();
