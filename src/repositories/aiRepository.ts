import { AiHistory, IAiHistory } from '../models/aiHistoryModel';
import { Types } from 'mongoose';

export class AiRepository {
  async saveHistory(data: {
    user?: string;
    type: 'advisor' | 'description_generator';
    inputData: Record<string, unknown>;
    outputData: Record<string, unknown>;
  }): Promise<IAiHistory> {
    return AiHistory.create({
      ...data,
      user: data.user ? new Types.ObjectId(data.user) : undefined,
    });
  }

  async findByUser(userId: string): Promise<IAiHistory[]> {
    return AiHistory.find({ user: userId }).sort({ createdAt: -1 });
  }
}
