import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

export function getGemini(): GoogleGenAI | null {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set for Chat.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

export async function generateChatResponse(messages: { role: string; content: string }[], systemInstruction: string) {
  const ai = getGemini();
  if (!ai) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  // We can simulate passing history or just use generateContent for full control
  const formattedContents = [
    ...messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }))
  ];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text;
  } catch (err: any) {
    console.error("Gemini Chat Error:", err);
    throw err;
  }
}
