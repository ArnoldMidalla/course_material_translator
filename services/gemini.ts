
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, Flashcard, ScheduleItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const explainConcept = async (context: string, text: string, level: string = 'standard') => {
  const prompt = `You are a helpful tutor explaining course material.
Context from document: ${context}
Selected text: ${text}
Explanation level: ${level} (simple/standard/advanced)

Provide a clear ${level} explanation of this concept. Include:
1. Main definition
2. Real-world example
3. Why it matters
4. Common misconceptions (if any)`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { temperature: 0.7 }
  });

  return response.text;
};

export const generateQuiz = async (documentContent: string, difficulty: string = 'medium'): Promise<QuizQuestion[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate 10 multiple choice questions from this course material.
Document content: ${documentContent.slice(0, 25000)}
Difficulty: ${difficulty}
Return the quiz as a JSON array.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return [];
  }
};

export const generateFlashcards = async (content: string): Promise<Partial<Flashcard>[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Create 15-20 flashcards from this content for spaced repetition.
Content: ${content.slice(0, 20000)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            front: { type: Type.STRING },
            back: { type: Type.STRING }
          },
          required: ["front", "back"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return [];
  }
};

export const chatWithDocument = async (query: string, chunks: string[], history: { role: 'user' | 'model', text: string }[]) => {
  const keywords = query.toLowerCase().split(' ').filter(w => w.length > 3);
  const relevantChunks = chunks
    .map(chunk => ({
      chunk,
      score: keywords.reduce((acc, kw) => acc + (chunk.toLowerCase().includes(kw) ? 1 : 0), 0)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(c => c.chunk)
    .join('\n\n');

  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are an AI study assistant. Answer questions based on this context: ${relevantChunks}. Be concise and accurate.`
    }
  });

  const response = await chat.sendMessage({ message: query });
  return response.text;
};

export const generateConceptMap = async (content: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract main topics/subtopics as nodes and edges for a concept map.
Content: ${content.slice(0, 15000)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          nodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                label: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["id", "label"]
            }
          },
          edges: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                source: { type: Type.STRING },
                target: { type: Type.STRING }
              },
              required: ["source", "target"]
            }
          }
        },
        required: ["nodes", "edges"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateStudySchedule = async (courseName: string, docContents: string[], examDate: string): Promise<ScheduleItem[]> => {
  const combinedContent = docContents.join("\n\n").slice(0, 20000);
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Create an optimal study schedule for '${courseName}' ending on ${examDate}. 
Use the following content overview: ${combinedContent}
Generate a 7-day plan.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING, description: 'e.g., Day 1, Monday' },
            topic: { type: Type.STRING },
            activity: { type: Type.STRING },
            duration: { type: Type.STRING }
          },
          required: ["day", "topic", "activity", "duration"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    return [];
  }
};
