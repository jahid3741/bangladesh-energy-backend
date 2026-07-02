import { GoogleGenAI } from '@google/genai';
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

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    logger.error('JSON parsing failed for AI response:', text);
    throw new AppError('AI returned a malformed response that could not be parsed.', 502);
  }
};

export class AiService {
  private aiRepository = new AiRepository();
  private ai: GoogleGenAI | null = null;

  constructor() {
    this.initializeClient();
  }

  private initializeClient() {
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      logger.warn('Gemini API key is missing or is using the default placeholder.');
      this.ai = null;
      return;
    }
    try {
      this.ai = new GoogleGenAI({ apiKey });
    } catch (error) {
      logger.error('Failed to initialize GoogleGenAI client:', error);
      this.ai = null;
    }
  }

  private getClient(): GoogleGenAI {
    if (!this.ai) {
      throw new AppError(
        'Gemini API key is not configured or client initialization failed. Please set a valid GEMINI_API_KEY in your env configuration.',
        502,
      );
    }
    return this.ai;
  }

  private handleGenerativeError(error: unknown): never {
    if (!(error instanceof Error)) {
      logger.error('Unknown generative AI exception:', error);
      throw new AppError('An unexpected AI service error occurred.', 502);
    }

    const message = error.message.toLowerCase();
    const errorMessage = error.message;
    logger.error('Google GenAI Error Details:', { message: errorMessage, stack: error.stack });

    // 1. Invalid API Key / Authentication
    if (
      message.includes('api_key_invalid') ||
      message.includes('api key not valid') ||
      message.includes('invalid api key') ||
      message.includes('invalid key') ||
      message.includes('auth') ||
      message.includes('unauthorized') ||
      message.includes('credential')
    ) {
      throw new AppError(
        'AI authentication failed: The provided API key is invalid or expired.',
        502,
      );
    }

    // 2. Quota / Rate Limiting
    if (
      message.includes('quota') ||
      message.includes('rate limit') ||
      message.includes('resource_exhausted') ||
      message.includes('exhausted') ||
      message.includes('429')
    ) {
      throw new AppError(
        'AI service rate limit exceeded or quota exhausted. Please try again later.',
        502,
      );
    }

    // 3. Model Unavailable / Invalid Model name
    if (
      message.includes('model_not_found') ||
      message.includes('model not found') ||
      message.includes('not available') ||
      message.includes('not found') ||
      message.includes('503')
    ) {
      throw new AppError(
        'The requested AI model (Gemini 2.5 Flash) is currently unavailable or unsupported.',
        502,
      );
    }

    // 4. Network / Connectivity
    if (
      message.includes('network') ||
      message.includes('fetch') ||
      message.includes('dns') ||
      message.includes('connect') ||
      message.includes('econnrefused') ||
      message.includes('timeout')
    ) {
      throw new AppError('AI service is unreachable due to network connectivity issues.', 502);
    }

    // 5. Default Google API / SDK errors
    throw new AppError(`AI recommendation service error: ${errorMessage}`, 502);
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
      const client = this.getClient();
      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new AppError('AI returned an empty response.', 502);
      }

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
      if (error instanceof AppError) {
        throw error;
      }
      this.handleGenerativeError(error);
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
      const client = this.getClient();
      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new AppError('AI returned an empty response.', 502);
      }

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
      if (error instanceof AppError) {
        throw error;
      }
      this.handleGenerativeError(error);
    }
  }

  async generateProductDescription(
    userId: string | undefined,
    data: {
      productName: string;
      category?: string;
      brand?: string;
      price?: string;
      keyFeatures?: string;
      targetAudience?: string;
    },
  ) {
    const { productName, category, brand, price, keyFeatures, targetAudience } = data;

    const prompt = `
You are an expert renewable energy product copywriter.

Write a professional ecommerce product description based on these details:
- Product Name: ${productName}
${category ? `- Category: ${category}` : ''}
${brand ? `- Brand: ${brand}` : ''}
${price ? `- Price: ${price}` : ''}
${keyFeatures ? `- Key Features: ${keyFeatures}` : ''}
${targetAudience ? `- Target Audience: ${targetAudience}` : ''}

Requirements:
- Attractive title
- 2 sentence short description
- Detailed product description
- 5 key benefits
- 4 recommended use cases
- 8 SEO keywords
- Professional tone
- Bangladesh market friendly
- No markdown
- No HTML
- JSON only

The response must be JSON only. Return exactly this structure:
{
  "title": "string (attractive title)",
  "shortDescription": "string (exactly 2 sentences)",
  "fullDescription": "string (detailed product description)",
  "benefits": ["string", "string", "string", "string", "string"],
  "bestFor": ["string", "string", "string", "string"],
  "seoKeywords": ["string", "string", "string", "string", "string", "string", "string", "string"]
}
`;

    try {
      const client = this.getClient();
      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new AppError('AI returned an empty response.', 502);
      }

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
      if (error instanceof AppError) {
        throw error;
      }
      this.handleGenerativeError(error);
    }
  }

  async getUserHistory(userId: string) {
    return this.aiRepository.findByUser(userId);
  }
}
