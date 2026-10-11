import { createOpenAI } from '@ai-sdk/openai';

export const vibecode = createOpenAI({
  baseURL: 'https://vibecode.bitrix24.com/v1',
  apiKey: process.env.VIBECODE_API_KEY || '',
});
