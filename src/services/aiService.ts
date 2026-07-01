import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env';
import { AiRepository } from '../repositories/aiRepository';
import { AppError } from '../errors/appError';
import { logger } from '../helpers/logger';

const parseGeminiResponse = (text: string): Record<string, unknown> => {
  let cleaned = text.trim();

  // Remove markdown code blocks if present (e.g., ```json ... ```)
  const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    cleaned = jsonMatch[1].trim();
  }

  // Extract from first '{' to last '}' to strip surrounding preamble/postamble text
  const startIdx = cleaned.indexOf('{');
  const endIdx = cleaned.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }

  return JSON.parse(cleaned);
};

export class AiService {
  private aiRepository = new AiRepository();
  private genAI: GoogleGenerativeAI | null = null;

  constructor() {
    if (env.GEMINI_API_KEY && env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      this.genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    }
  }

  private getModel() {
    if (!this.genAI) {
      throw new AppError(
        'Gemini API key is not configured or is using the placeholder. Please set a valid GEMINI_API_KEY in your .env file.',
        502,
      );
    }
    return this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async getRecommendation(
    userId: string | undefined,
    data: {
      propertyType: 'residential' | 'commercial' | 'agricultural' | 'industrial' | 'small-business';
      monthlyElectricityBill: number;
      primaryGoal: 'reduce-bill' | 'load-shedding-backup' | 'off-grid-independence';
    },
  ) {
    const { propertyType, monthlyElectricityBill, primaryGoal } = data;

    const prompt = `
You are an expert Renewable Energy Advisor specializing in Bangladesh's energy context.
Analyze the following specifications and recommend a customized solar energy solution:
- Property Type: ${propertyType}
- Monthly Electricity Bill: ${monthlyElectricityBill} BDT
- Primary Goal: ${primaryGoal}

Provide the recommendation in JSON format. The JSON must exactly match this structure:
{
  "solarPanelCapacity": "string (e.g. '3.2 kWp')",
  "inverter": "string (e.g. '3 kW Hybrid Inverter')",
  "battery": "string (e.g. '4x 150Ah Deep Cycle Gel Batteries')",
  "estimatedPriceRange": "string (e.g. '280,000 - 320,000 BDT')",
  "shortExplanation": "string (a brief analysis of the load requirements and sizing)",
  "energySavingRecommendation": "string (practical advice on reducing consumption in Bangladesh)"
}
`;

    try {
      const model = this.getModel();
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = result.response.text();
      const outputData = parseGeminiResponse(responseText);

      // Save to database history
      await this.aiRepository.saveHistory({
        user: userId,
        type: 'advisor',
        inputData: data as Record<string, unknown>,
        outputData,
      });

      return outputData;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      logger.error('Gemini Advisor Error:', error);
      throw new AppError(`AI recommendation service error: ${errorMessage}`, 502);
    }
  }

  async generateDescription(
    userId: string | undefined,
    data: {
      productName: string;
      category: string;
      brand: string;
      specifications: Record<string, string>;
    },
  ) {
    const { productName, category, brand, specifications } = data;

    const prompt = `
You are a professional copywriter for a premium renewable energy marketplace in Bangladesh.
Generate a professional, marketing-ready product description based on these details:
- Product Name: ${productName}
- Category: ${category}
- Brand: ${brand}
- Specifications: ${JSON.stringify(specifications)}

Provide the description in JSON format. The JSON must exactly match this structure:
{
  "description": "string (a professional 2-3 paragraph product description)",
  "keyFeatures": ["string", "string", "string" (at least 3 key selling points)],
  "seoSummary": "string (a search-engine-friendly meta description under 160 characters)"
}
`;

    try {
      const model = this.getModel();
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = result.response.text();
      const outputData = parseGeminiResponse(responseText);

      // Save to database history
      await this.aiRepository.saveHistory({
        user: userId,
        type: 'description_generator',
        inputData: data as Record<string, unknown>,
        outputData,
      });

      return outputData;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      logger.error('Gemini Description Generator Error:', error);
      throw new AppError(`AI description generator service error: ${errorMessage}`, 502);
    }
  }

  async getUserHistory(userId: string) {
    return this.aiRepository.findByUser(userId);
  }
}
