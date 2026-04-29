/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { AISolution, StudySession, StudyReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateSolution(title: string, description: string, category: string): Promise<AISolution> {
  const prompt = `
    A student has posted a problem in the "Student Pain Marketplace".
    
    Category: ${category}
    Title: ${title}
    Description: ${description}
    
    As an empathetic and practical AI mentor, please provide:
    1. A simple, encouraging explanation of the problem and its root causes.
    2. A list of 3-5 concrete step-by-step solutions.
    3. A clear 7-day action plan to tackle this.
    
    Return the response as a JSON object matching this schema:
    {
      "explanation": "string",
      "steps": ["string", "string", ...],
      "plan": [{"day": 1, "task": "string"}, ...]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            plan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.INTEGER },
                  task: { type: Type.STRING }
                },
                required: ["day", "task"]
              }
            }
          },
          required: ["explanation", "steps", "plan"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result as AISolution;
  } catch (error) {
    console.error("Error generating solution:", error);
    throw new Error("Failed to generate AI solution.");
  }
}

export async function checkContentModeration(text: string): Promise<boolean> {
  const prompt = `
    You are a content moderator for a student community app called "Student Pain Marketplace".
    Determine if the following text contains abusive, hateful, sexually explicit, or highly inappropriate content:
    
    ---
    ${text}
    ---
    
    Return JSON: {"isSafe": boolean}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSafe: { type: Type.BOOLEAN }
          },
          required: ["isSafe"]
        }
      }
    });

    const result = JSON.parse(response.text || '{"isSafe": true}');
    return result.isSafe;
  } catch (error) {
    console.error("Moderation error:", error);
    return true; // Default to safe if model fails
  }
}

export async function getKimiStudyReport(sessions: StudySession[]): Promise<StudyReport> {
  const sessionSummary = sessions.map(s => `${s.subject}: ${s.duration} mins on ${new Date(s.timestamp).toLocaleDateString()}`).join('\n');
  
  const prompt = `
    You are "Kimi AI", an advanced academic performance analyst.
    Based on the following student study sessions, analyze their progress and provide a report.
    
    Sessions:
    ${sessionSummary}
    
    Return JSON:
    {
      "summary": "High-level summary of their week",
      "strengths": ["list", "of", "strengths"],
      "weaknesses": ["list", "of", "areas", "to", "improve"],
      "recommendations": ["actionable", "steps"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}') as StudyReport;
  } catch (error) {
    console.error("Kimi AI Error:", error);
    throw error;
  }
}
