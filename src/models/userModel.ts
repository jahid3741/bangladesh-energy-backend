import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  clerkId: string;
  email: string;
  role: 'user' | 'manager' | 'admin';
  fullName: string;
  imageUrl?: string;
  profile: {
    firstName: string;
    lastName: string;
    phoneNumber?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    clerkId: {
      type: String,
      required: [true, 'Clerk User ID is required'],
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    fullName: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['user', 'manager', 'admin'],
      default: 'user',
      required: true,
    },
    profile: {
      firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
      },
      lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
      },
      phoneNumber: {
        type: String,
        trim: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

// Bi-directional hook to ensure compatibility between Clerk webhooks and local seed profile structure
userSchema.pre('save', function (next) {
  if (this.fullName) {
    const parts = this.fullName.trim().split(/\s+/);
    if (!this.profile) {
      this.profile = { firstName: '', lastName: '' };
    }
    this.profile.firstName = parts[0] || 'User';
    this.profile.lastName = parts.slice(1).join(' ') || 'Name';
  } else if (this.profile?.firstName) {
    this.fullName = `${this.profile.firstName} ${this.profile.lastName || ''}`.trim();
  }

  if (!this.fullName) {
    this.fullName = 'Anonymous User';
  }

  next();
});

export const User = model<IUser>('User', userSchema);
