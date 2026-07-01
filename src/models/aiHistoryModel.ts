import { Schema, model, Document, Types } from 'mongoose';

export interface IAiHistory extends Document {
  user?: Types.ObjectId;
  type: 'advisor' | 'description_generator';
  inputData: Record<string, unknown>;
  outputData: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const aiHistorySchema = new Schema<IAiHistory>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    type: {
      type: String,
      enum: ['advisor', 'description_generator'],
      required: [true, 'AI interaction type is required'],
      index: true,
    },
    inputData: {
      type: Schema.Types.Mixed,
      required: [true, 'Input parameters are required'],
    },
    outputData: {
      type: Schema.Types.Mixed,
      required: [true, 'AI output response is required'],
    },
  },
  {
    timestamps: true,
  },
);

export const AiHistory = model<IAiHistory>('AiHistory', aiHistorySchema);
