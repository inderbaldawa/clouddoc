/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

export interface ProcessedDocument {
  id: string;
  filename: string;
  processedAt: string;
  wordCount: number;
  tags: string[];
  summary: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function processDocumentWithAI(file: File): Promise<Partial<ProcessedDocument>> {
  // Convert file to base64 for Gemini
  const base64Data = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.readAsDataURL(file);
  });

  const prompt = `
    Perform OCR and document analysis on this file.
    Extract:
    1. A short 1-sentence summary of the content.
    2. Approximate word count.
    3. 3-5 relevant tags/categories.
    
    Return the result strictly as a JSON object with keys: summary (string), wordCount (number), tags (string[]).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Data,
                mimeType: file.type
              }
            }
          ]
        }
      ]
    });

    const text = response.text;
    if (!text) throw new Error("No response text");

    // Basic JSON extraction from markdown if model wraps it
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      return {
        ...data,
        status: 'completed',
        filename: file.name,
        processedAt: new Date().toISOString()
      };
    }
    throw new Error("Failed to parse AI response");
  } catch (error) {
    console.error("AI Processing error:", error);
    return {
      status: 'failed',
      filename: file.name,
    };
  }
}
