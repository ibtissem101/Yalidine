import { GoogleGenAI } from "@google/genai";
import { Anomaly, Courier } from "../types";
import { db, QueryFilter } from "./mockDb";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAnomalyReport = async (anomaly: Anomaly, courier: Courier): Promise<string> => {
  if (!process.env.API_KEY) {
    return "AI Analysis Unavailable: API Key missing.";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Act as a Logistics Operation Manager AI. Analyze the following anomaly and provide a concise, professional operational assessment (max 3 sentences).
        
        Context:
        - Issue: ${anomaly.type}
        - Severity: ${anomaly.severity}
        - Description: ${anomaly.description}
        - Courier: ${courier.name} (Vehicle: ${courier.vehicleId})
        
        Suggest a potential cause and a recommended action.
      `,
    });
    return response.text || "Analysis pending...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI Analysis currently unavailable.";
  }
};

export const generateSmartLabelDescription = async (sender: string, recipient: string, contents: string): Promise<string> => {
  if (!process.env.API_KEY) return "Standard Priority Parcel";
  
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate a very short, code-like routing description (max 5 words) for a label based on: Sender ${sender}, Recipient ${recipient}, Contents ${contents}. Example: "PRIORITY-ELEC-FRAGILE"`
    });
    return response.text || "ROUTING-PENDING";
  } catch (e) {
    return "STANDARD-ROUTING";
  }
}

// --- Chatbot Logic (Text -> SQL -> Answer) ---

export const processChatQuery = async (userQuestion: string): Promise<string> => {
  if (!process.env.API_KEY) return "I'm sorry, but I'm not connected to the AI network (API Key Missing).";

  try {
    // STEP 1: Generate SQL (JSON) from Natural Language
    const schemaPrompt = `
      You are a database interface for Yalidine Logistics. 
      Convert the user's question into a JSON object to query the database.
      
      Available Tables & Columns:
      - parcels: id, status, courierId, recipient.name, sender.name, details.codAmount
      - couriers: id, name, status, vehicleId
      - anomalies: id, type, severity, resolved
      
      Rules:
      1. Return ONLY valid JSON. No markdown.
      2. Format: { "table": "parcels" | "couriers" | "anomalies", "filters": { "column": "value" } }
      3. If the user asks for "all" or general info, return empty filters: {}.
      4. Fuzzy match names if needed.
      
      User Question: "${userQuestion}"
    `;

    const sqlGenResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: schemaPrompt
    });

    let query: QueryFilter;
    try {
      // Sanitize markdown code blocks if Gemini adds them
      const rawText = sqlGenResponse.text?.replace(/```json/g, '').replace(/```/g, '').trim() || "{}";
      query = JSON.parse(rawText);
    } catch (e) {
      console.error("Failed to parse generated SQL:", e);
      return "I couldn't understand how to query the database for that. Could you be more specific?";
    }

    // STEP 2: Execute Query
    const results = db.executeQuery(query);
    
    // STEP 3: Generate Natural Language Answer
    const answerPrompt = `
      User Question: "${userQuestion}"
      
      Database Query Executed: ${JSON.stringify(query)}
      
      Query Results (${results.length} records):
      ${JSON.stringify(results).substring(0, 10000)} // Limit context size
      
      Task: Answer the user's question naturally based *only* on the provided results. 
      - If results are empty, say so politely.
      - Be concise and professional.
      - If listing items, list max 3 and summarize the rest.
    `;

    const finalResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: answerPrompt
    });

    return finalResponse.text || "I found data, but couldn't summarize it.";

  } catch (error) {
    console.error("Chatbot Error:", error);
    return "I encountered a system error processing your request.";
  }
};