import { OpenAI } from 'openai';
import { logger } from '../utils/logger';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-proj-test-key',
});

export class AIService {
  /**
   * Generate AI questions based on RFQ details
   */
  static async generateQuestions(
    productCategory: string,
    productDescription: string,
    specialRequirements: string,
  ): Promise<string[]> {
    try {
      logger.info('[AI Service] Generating questions for RFQ', {
        category: productCategory,
      });

      const prompt = `You are an expert procurement assistant. Based on the following product request, generate exactly 5 specific, practical questions that will help suppliers provide accurate quotes.

Product Category: ${productCategory}
Product Description: ${productDescription}
Special Requirements: ${specialRequirements || 'None'}

Requirements:
- Generate exactly 5 questions
- Each question should be specific and actionable
- Questions should cover: specifications, materials, customization, compliance, and timeline
- Format each question on a new line starting with "Q1:", "Q2:", etc.

Generate the questions now:`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content || '';
      const questions = content
        .split('\n')
        .filter((q) => q.trim().match(/^Q\d+:/))
        .map((q) => q.replace(/^Q\d+:\s*/, '').trim())
        .filter((q) => q.length > 0);

      logger.info('[AI Service] Questions generated successfully', {
        count: questions.length,
      });

      // Return exactly 5 questions, pad with defaults if needed
      while (questions.length < 5) {
        questions.push(`Please provide details about specification ${questions.length + 1}`);
      }

      return questions.slice(0, 5);
    } catch (error) {
      logger.error('[AI Service] Error generating questions', { error });
      // Return default questions as fallback
      return [
        'What are the exact specifications and dimensions required?',
        'What materials or components should be used?',
        'Do you require any customization or modifications?',
        'What certifications or compliance standards are required?',
        'What is your preferred delivery timeline and packaging?',
      ];
    }
  }

  /**
   * Generate price estimate for RFQ based on similar quotes
   */
  static async estimatePrice(
    productCategory: string,
    quantityNeeded: number,
    productDescription: string,
    answers: Record<string, string>,
  ): Promise<{
    estimatedUnitPrice: number;
    estimatedTotalPrice: number;
    confidenceScore: number;
    reasoning: string;
  }> {
    try {
      logger.info('[AI Service] Estimating price for RFQ', {
        category: productCategory,
        quantity: quantityNeeded,
      });

      const prompt = `You are an expert supply chain pricing analyst. Based on the following RFQ details, provide a realistic price estimate.

Category: ${productCategory}
Quantity: ${quantityNeeded}
Description: ${productDescription}
Buyer Answers: ${JSON.stringify(answers, null, 2)}

Provide your response in this exact JSON format:
{
  "estimatedUnitPrice": <number in USD>,
  "confidenceScore": <0-100 percentage>,
  "reasoning": "<brief explanation of pricing factors>"
}

Consider:
- Market rates for this product category
- Volume discounts (lower unit price for higher quantities)
- Complexity and customization requirements
- Timeframe constraints
- Special certifications or requirements

Provide realistic estimates based on typical market conditions.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 300,
      });

      const content = response.choices[0]?.message?.content || '{}';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

      const estimatedUnitPrice = Math.max(parsed.estimatedUnitPrice || 50, 1);
      const confidenceScore = Math.max(Math.min(parsed.confidenceScore || 75, 100), 0);
      const estimatedTotalPrice = estimatedUnitPrice * quantityNeeded;

      logger.info('[AI Service] Price estimated successfully', {
        unitPrice: estimatedUnitPrice,
        totalPrice: estimatedTotalPrice,
        confidence: confidenceScore,
      });

      return {
        estimatedUnitPrice,
        estimatedTotalPrice,
        confidenceScore,
        reasoning: parsed.reasoning || 'Based on market analysis and similar products',
      };
    } catch (error) {
      logger.error('[AI Service] Error estimating price', { error });
      // Return conservative fallback estimate
      const fallbackUnitPrice = Math.max(quantityNeeded > 1000 ? 50 : 100, 10);
      return {
        estimatedUnitPrice: fallbackUnitPrice,
        estimatedTotalPrice: fallbackUnitPrice * quantityNeeded,
        confidenceScore: 50,
        reasoning: 'Fallback estimate based on category and quantity',
      };
    }
  }
}
