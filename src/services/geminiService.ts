import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.warn('Warning: VITE_GEMINI_API_KEY is not set in .env file');
}

const genAI = new GoogleGenerativeAI(apiKey);

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

let conversationHistory: Array<{ role: string; parts: Array<{ text: string }> }> = [];

export async function sendMessageToGemini(userMessage: string): Promise<string> {
  try {
    if (!apiKey) {
      throw new Error('API key not configured. Please add VITE_GEMINI_API_KEY to your .env file');
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    conversationHistory.push({
      role: 'user',
      parts: [{ text: userMessage }],
    });

    const response = await model.generateContent({
      contents: conversationHistory,
    });

    const aiResponse = response.response.text();

    conversationHistory.push({
      role: 'model',
      parts: [{ text: aiResponse }],
    });

    return aiResponse;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
}

export function resetConversation() {
  conversationHistory = [];
}

export function getConversationHistory() {
  return conversationHistory;
}
