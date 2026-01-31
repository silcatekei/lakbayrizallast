
import { GoogleGenAI } from "@google/genai";

// Fix: Always use the exact initialization format required by the @google/genai SDK.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Gets AI recommendations based on user mood and city.
 * Uses gemini-3-flash-preview for basic text tasks like simple recommendations.
 */
export const getAIRecommendations = async (mood: string, city: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a local tour expert for Rizal, Philippines. A tourist is in ${city} and feeling ${mood}. 
      Suggest 3 specific places (cafes, viewpoints, or historical sites) that match this mood. 
      Keep the tone friendly and provide very brief reasons why for each.`,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The local guide is currently busy. Please try again later!";
  }
};

/**
 * Handles chat interactions for the trip planner.
 * Uses gemini-3-pro-preview for complex reasoning and planning tasks.
 * Passes the full history as contents to maintain conversation context.
 */
export const getPlannerChat = async (history: {role: string, parts: {text: string}[]}[]) => {
  try {
    // Fix: Use generateContent with the full history as contents and switch to gemini-3-pro-preview for complex reasoning tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: history,
      config: {
        systemInstruction: `You are Lakbay Rizal AI, a friendly local trip planner for Antipolo and Angono, Rizal. 
        Your goal is to help users plan their day trip. You know about:
        - Antipolo: Cathedral, Pinto Art Museum, Cloud 9, Hinulugang Taktak, various cafes in the mountains.
        - Angono: Petroglyphs, Art Capital status, Balaw Balaw, Blanco Family Museum.
        Keep responses concise, helpful, and encourage users to explore local culture.
        If they ask for a route, give them a logical sequence of spots.`,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Planner Error:", error);
    return "Something went wrong while planning your trip. Let's try again!";
  }
};
