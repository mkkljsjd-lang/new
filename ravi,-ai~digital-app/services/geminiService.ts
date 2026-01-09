
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Basic text generation utility
 */
export const generateText = async (prompt: string, systemInstruction?: string, model: string = 'gemini-3-flash-preview'): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction || "You are a helpful assistant.",
      },
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini generateText error:", error);
    return "An error occurred while generating text.";
  }
};

/**
 * JSON generation utility with schema support
 */
export const generateJSON = async (prompt: string, schema?: any, systemInstruction?: string, model: string = 'gemini-3-flash-preview'): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini generateJSON error:", error);
    return {};
  }
};

/**
 * Search-grounded generation utility
 */
export const generateWithSearch = async (prompt: string, model: string = 'gemini-3-pro-preview'): Promise<{ text: string, sources: { uri: string, title: string }[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.filter(chunk => chunk.web)
      .map(chunk => ({
        uri: chunk.web?.uri || "",
        title: chunk.web?.title || ""
      })) || [];

    return {
      text: response.text || "",
      sources
    };
  } catch (error) {
    console.error("Gemini generateWithSearch error:", error);
    return { text: "Error fetching data with search.", sources: [] };
  }
};

/**
 * Multimodal audio analysis utility
 */
export const analyzeAudio = async (audioBase64: string, prompt: string, systemInstruction?: string, model: string = 'gemini-3-pro-preview'): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'audio/webm',
              data: audioBase64
            }
          },
          { text: prompt }
        ]
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini analyzeAudio error:", error);
    return { error: "Failed to analyze audio." };
  }
};

/**
 * High-level wrapper for summarization (re-using generateText)
 */
export const summarizeContent = async (text: string): Promise<string> => {
  if (!text || text.trim().length < 50) return "Content too short to summarize.";
  return generateText(
    `Summarize the following notes or document text in a concise, bullet-pointed student-friendly format. Focus on key takeaways and action items:\n\n${text}`,
    "You are a study assistant that provides high-quality, clear summaries of academic notes and documents."
  );
};

/**
 * High-level wrapper for key concept extraction (re-using generateJSON)
 */
export const extractKeyConcepts = async (text: string): Promise<string[]> => {
  return generateJSON(
    `Extract up to 5 key academic concepts or keywords from the following text:\n\n${text}`,
    {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  );
};
