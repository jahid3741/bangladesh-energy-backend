import { Schema, model, Document, Types } from 'mongoose';

export interface IBlog extends Document {
  title: string;
  slug: string;
  content: string;
  author: Types.ObjectId;
  image?: string;
  readTime: number;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const blogSchema = new Schema<IBlog>(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      index: true,
      trim: true,
      lowercase: true,
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
      trim: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author reference is required'],
      index: true,
    },
    image: {
      type: String,
      trim: true,
    },
    readTime: {
      type: Number,
      required: [true, 'Estimated read time is required'],
      min: [1, 'Read time must be at least 1 minute'],
      default: 5,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Search indexing for blog search features
blogSchema.index({ title: 'text', content: 'text' });

export const Blog = model<IBlog>('Blog', blogSchema);
