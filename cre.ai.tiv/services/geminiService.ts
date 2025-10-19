import { GoogleGenAI, Chat, Content, Part, GenerateContentResponse, Type } from "@google/genai";
import type { Message, ImagePart, Task } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const defaultModel = 'gemini-2.5-flash';

// Helper to convert our Message history to Gemini's Content history
const buildGeminiHistory = (history: Message[]): Content[] => {
    return history.map(msg => {
        const parts: Part[] = [{ text: msg.parts[0].text }];
        if (msg.images) {
            msg.images.forEach(img => {
                parts.unshift({ // Add images before text for better prompting
                    inlineData: {
                        mimeType: img.mimeType,
                        data: img.data,
                    }
                });
            });
        }
        return {
            role: msg.role,
            parts: parts,
        };
    });
};


export function createChatSession(history?: Message[], model?: string, systemInstruction?: string): Chat {
    const chat: Chat = ai.chats.create({
        model: model || defaultModel,
        config: {
            systemInstruction: systemInstruction || 'You are a helpful and creative assistant. Format your responses using markdown for readability, including code snippets when appropriate.',
        },
        history: history ? buildGeminiHistory(history) : [], 
    });
    return chat;
}

export async function performSearch(prompt: string): Promise<{ text: string, groundingChunks?: any[] }> {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
           model: defaultModel,
           contents: prompt,
           config: {
             tools: [{googleSearch: {}}],
           },
        });
        
        const text = response.text;
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        
        return { text, groundingChunks };
    } catch (error) {
        console.error("Error performing search:", error);
        throw new Error("Failed to fetch search results.");
    }
}

export async function generateTitle(prompt: string): Promise<string> {
    try {
        const result = await ai.models.generateContent({
            model: defaultModel,
            contents: `Summarize this prompt in 3-5 words to use as a title. Be concise and descriptive. Do not use quotes or any introductory text. Prompt: "${prompt}"`,
        });
        return result.text.trim().replace(/"/g, ''); // Clean up response
    } catch (error) {
        console.error("Error generating title:", error);
        return "New Chat"; // Fallback title
    }
}

export async function generateImage(prompt: string): Promise<ImagePart> {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '1:1',
            },
        });

        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("No image was generated.");
        }
        
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;

        return {
            data: base64ImageBytes,
            mimeType: 'image/jpeg'
        };

    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate image.");
    }
}

export async function synthesizeContent(prompt: string): Promise<{ title: string; content: string }> {
    try {
        const response = await ai.models.generateContent({
            model: defaultModel,
            contents: prompt,
            config: {
                systemInstruction: 'You are an expert editor and synthesizer. Your task is to merge disparate pieces of text into a single, well-structured, and coherent whole. You will also generate a concise title for the merged content. Preserve the original intent and information while improving the flow and removing redundancy. The content part should be formatted in Markdown.',
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: {
                            type: Type.STRING,
                            description: 'A concise and descriptive title for the synthesized content, summarizing the main theme. Maximum 5 words.'
                        },
                        content: {
                            type: Type.STRING,
                            description: 'The merged and synthesized content, formatted in Markdown.'
                        }
                    },
                    required: ['title', 'content']
                }
            }
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        return { title: result.title || 'Merged Content', content: result.content || '' };
    } catch (error) {
        console.error("Error synthesizing content:", error);
        throw new Error("Failed to synthesize content with AI.");
    }
}

export async function generateTasks(content: string): Promise<Array<{ content: string; priority: Task['priority'] }>> {
    try {
        const prompt = `Based on the following content, generate a list of actionable tasks. For each task, provide a concise description and assign a priority level ('high', 'medium', or 'low').

        CONTENT:
        ---
        ${content}
        ---
        
        Generate between 2 and 5 tasks.`;

        const response = await ai.models.generateContent({
            model: defaultModel,
            contents: prompt,
            config: {
                systemInstruction: 'You are a project manager AI. Your job is to break down content into actionable tasks and prioritize them logically.',
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        tasks: {
                            type: Type.ARRAY,
                            description: 'A list of generated tasks.',
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    content: {
                                        type: Type.STRING,
                                        description: 'The description of the task.'
                                    },
                                    priority: {
                                        type: Type.STRING,
                                        description: "The priority of the task, can be 'high', 'medium', or 'low'."
                                    }
                                },
                                required: ['content', 'priority']
                            }
                        }
                    },
                    required: ['tasks']
                }
            }
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);

        if (result.tasks && Array.isArray(result.tasks)) {
            const validPriorities: Array<Task['priority']> = ['high', 'medium', 'low'];
            return result.tasks.map((task: any) => ({
                content: task.content || 'Untitled Task',
                priority: validPriorities.includes(task.priority) ? task.priority : 'medium'
            })).filter((task: any) => task.content);
        }
        
        return [];

    } catch (error) {
        console.error("Error generating tasks:", error);
        throw new Error("Failed to generate tasks with AI.");
    }
}