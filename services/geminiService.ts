import { GoogleGenAI } from "@google/genai";
import { SPCStats, Part, Measurement, ChatMessage } from "../types";

const API_KEY = process.env.API_KEY || '';

export const getGeminiResponse = async (
  messages: ChatMessage[], 
  stats: SPCStats, 
  currentPart: Part,
  recentMeasurements: Measurement[]
): Promise<string> => {
  if (!API_KEY) {
    return "API Key is missing. Please configure the environment.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // Construct context
    const recentValues = recentMeasurements.slice(-5).map(m => m.value.toFixed(3)).join(', ');
    const context = `
      You are SPC-Pulse, an expert industrial process control assistant for the BrakeSpec SPC app.
      
      Current Process Status:
      - Part: ${currentPart.name}
      - Nominal: ${currentPart.nominal}
      - Tolerances: LSL ${currentPart.lsl}, USL ${currentPart.usl}
      - Cpk: ${stats.cpk.toFixed(3)} (Target > 1.33)
      - Mean: ${stats.mean.toFixed(3)}
      - Last 5 Readings: [${recentValues}]
      
      Interpret the Cpk value. If Cpk < 1.0, suggest stopping the line. If 1.0 < Cpk < 1.33, suggest monitoring. If Cpk > 1.33, confirm process is capable.
      Keep answers concise, professional, and suitable for a factory floor operator or quality engineer.
    `;

    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: context,
      },
    });

    // Replay history
    // Note: In a real app, we'd maintain the chat history object properly. 
    // For this stateless call wrapper, we just send the last message with context.
    // To keep it simple and robust for this demo structure:
    
    const lastUserMessage = messages[messages.length - 1];
    
    const response = await chat.sendMessage({
      message: lastUserMessage.text
    });

    return response.text || "I couldn't process that request.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm having trouble connecting to the network right now. Please check your connection.";
  }
};
