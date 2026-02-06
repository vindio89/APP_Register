
import { GoogleGenAI } from "@google/genai";
import { Player } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;
  private modelName = 'gemini-3-pro-preview';

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async getCoachAdvice(players: Player[], query: string) {
    const context = players
      .filter(p => p.status !== 'baja')
      .map(p => `${p.lastName} ${p.firstName} (${p.status})`)
      .join(', ');
    
    const chat = this.ai.chats.create({
      model: this.modelName,
      config: {
        systemInstruction: `Eres un Asistente Técnico de Rugby de alto nivel. 
        Estás ayudando a un entrenador a gestionar su equipo. 
        Tienes acceso a la lista de jugadores y su estado actual: ${context}.
        Responde de forma concisa, motivadora y técnica. Ofrece ejercicios de entrenamiento específicos si se te solicita.`
      }
    });

    return chat.sendMessageStream({ message: query });
  }
}

export const geminiService = new GeminiService();
