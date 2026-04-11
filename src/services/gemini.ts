import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface CreditAnalysis {
  score: number;
  riskLevel: "High" | "Medium" | "Good" | "Excellent";
  summary: string;
  explanation: string;
  positiveIndicators: string[];
  negativeIndicators: string[];
  recommendation: string;
  assumptions: string[];
  limitations: string[];
}

export async function analyzeStatement(base64Image: string, mimeType: string): Promise<CreditAnalysis> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze the provided mobile money transaction statement (MTN MoMo or Airtel Money).
    
    Tasks:
    1. Extract transaction data: dates, types, descriptions, amounts, fees, and balances.
    2. Analyze financial history:
       - Income frequency and stability (e.g., regular salary vs irregular deposits).
       - Spending patterns (e.g., utilities, airtime, betting, transfers).
       - Irregular or risky behavior (e.g., betting transactions, high fee-to-amount ratios, frequent small loans).
       - Financial discipline (e.g., maintaining a balance, savings behavior).
    3. Generate a credit score based on this scale:
       - 0 - 3,000: High Risk
       - 3,001 - 10,000: Medium Risk
       - 10,001 - 20,000: Good Credit Behavior
       - 20,001+ : Excellent Financial Behavior
    4. Provide:
       - A clear explanation for the score.
       - Key positive and negative indicators.
       - A final summary (Risk level: High, Medium, Low).
       - A simple recommendation for loan eligibility.
       - Clear statement of assumptions and limitations (especially if data is insufficient).
    
    IMPORTANT:
    - Be fair and objective.
    - Do not assume missing data.
    - If data is insufficient, clearly state the limitations.
    - Return the response in valid JSON format.
    
    JSON Structure:
    {
      "score": number,
      "riskLevel": "High" | "Medium" | "Good" | "Excellent",
      "summary": "string",
      "explanation": "string (markdown)",
      "positiveIndicators": ["string"],
      "negativeIndicators": ["string"],
      "recommendation": "string",
      "assumptions": ["string"],
      "limitations": ["string"]
    }
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          { inlineData: { data: base64Image.split(",")[1], mimeType } }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json"
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  try {
    return JSON.parse(text) as CreditAnalysis;
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new Error("Failed to analyze statement data structure.");
  }
}
