import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CocoaData, RiskLevel } from "../types";

// Fallback data with direct Wikimedia URLs for logos to ensure they appear correctly
const FALLBACK_DATA: CocoaData = {
  facts: [
    {
      title: "1.5 Million Children",
      description: "Approximate number of children working illegally in cocoa production in West Africa."
    },
    {
      title: "$1 per Day",
      description: "The average daily income of a cocoa farmer, contributing to the need for unpaid family labor."
    },
    {
      title: "Hazardous Work",
      description: "95% of children working in cocoa are involved in hazardous tasks like using machetes or carrying heavy loads."
    }
  ],
  trends: [
    { year: "2010", count: 2.1, label: "2.1M" },
    { year: "2013", count: 2.0, label: "2.0M" },
    { year: "2016", count: 2.3, label: "2.3M (Spike)" },
    { year: "2019", count: 1.5, label: "1.5M" },
    { year: "2022", count: 1.4, label: "1.4M" },
    { year: "2024", count: 1.3, label: "1.3M (Est)" }
  ],
  brands: [
    { 
      name: "Whittaker's", 
      riskLevel: RiskLevel.LOW, 
      ethicalScore: 90, 
      description: "New Zealand brand with transparent supply chains and Fairtrade commitments.", 
      website: "whittakers.co.nz",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/5/53/Whittakers_Logo.svg"
    },
    { 
      name: "Haigh's", 
      riskLevel: RiskLevel.LOW, 
      ethicalScore: 85, 
      description: "Australian family-owned, uses UTZ certified cocoa for all products.", 
      website: "haighschocolates.com.au",
      logoUrl: "" // Will fall back to Google Favicon which works well for Haigh's
    },
    { 
      name: "Tony's Chocolonely", 
      riskLevel: RiskLevel.LOW, 
      ethicalScore: 98, 
      description: "Founded specifically to end slavery in the chocolate industry. 100% traceable.", 
      website: "tonyschocolonely.com",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/6/62/Tony%27s_Chocolonely_logo.svg"
    },
    { 
      name: "Cadbury", 
      riskLevel: RiskLevel.MEDIUM, 
      ethicalScore: 55, 
      description: "Uses 'Cocoa Life' program, but critics argue it lacks full transparency compared to Fairtrade.", 
      website: "cadbury.co.uk",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Cadbury_Script_logo.svg"
    },
    { 
      name: "Lindt", 
      riskLevel: RiskLevel.MEDIUM, 
      ethicalScore: 60, 
      description: "Has its own farming program, but not fully third-party certified for all ingredients.", 
      website: "lindt.com",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/a/af/Lindt_logo.svg"
    },
    { 
      name: "Nestlé", 
      riskLevel: RiskLevel.HIGH, 
      ethicalScore: 40, 
      description: "Facing lawsuits and criticism despite the 'Cocoa Plan'. Scale makes full oversight difficult.", 
      website: "nestle.com",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/b/bf/Nestl%C3%A9_text_logo.svg"
    },
    { 
      name: "Mars", 
      riskLevel: RiskLevel.HIGH, 
      ethicalScore: 42, 
      description: "Commitments to deforestation-free cocoa exist, but child labor persists in supply chain.", 
      website: "mars.com",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/1/1d/Mars_Wrigley_logo.svg"
    },
    { 
      name: "Ferrero", 
      riskLevel: RiskLevel.MEDIUM, 
      ethicalScore: 58, 
      description: "Stronger on deforestation than labor rights, though making progress with traceability.", 
      website: "ferrero.com",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/1/12/Ferrero_logo.svg"
    },
    { 
      name: "Darrell Lea", 
      riskLevel: RiskLevel.MEDIUM, 
      ethicalScore: 65, 
      description: "Uses Cocoa Horizons sustainably sourced cocoa, improved from previous years.", 
      website: "darrelllea.com.au",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/8/8e/Darrell_Lea_Logo.svg"
    },
    { 
      name: "Hershey's", 
      riskLevel: RiskLevel.HIGH, 
      ethicalScore: 35, 
      description: "Often rated lower on ethical scorecards due to lack of supply chain visibility.", 
      website: "thehersheycompany.com",
      logoUrl: "https://upload.wikimedia.org/wikipedia/commons/8/82/Hershey%27s_Logo.svg"
    }
  ]
};

export const fetchCocoaData = async (): Promise<CocoaData> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.warn("No API Key found, using fallback data.");
      return FALLBACK_DATA;
    }

    const ai = new GoogleGenAI({ apiKey });

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        facts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["title", "description"]
          }
        },
        trends: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              year: { type: Type.STRING },
              count: { type: Type.NUMBER, description: "Number in millions" },
              label: { type: Type.STRING },
            },
            required: ["year", "count", "label"]
          }
        },
        brands: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High", "Unknown"] },
              ethicalScore: { type: Type.NUMBER },
              description: { type: Type.STRING },
              website: { type: Type.STRING, description: "Main domain for the brand, e.g. nestle.com" },
              logoUrl: { type: Type.STRING, description: "A valid HTTP URL to the brand's logo (PNG or SVG) if available." }
            },
            required: ["name", "riskLevel", "ethicalScore", "description", "website"]
          }
        }
      },
      required: ["facts", "trends", "brands"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        Generate a dataset for a presentation on Child Labor in Cocoa production.
        1. 3 astounding/shocking short facts.
        2. A trend dataset (approx 6-8 points) showing estimated millions of children in child labor in West Africa from 2010 to 2024.
        3. A list of 10 major chocolate brands sold in Australia. 
           Rate their Child Labor Risk (Low/Medium/High) and give an Ethical Score (0-100).
           Provide a very brief 1 sentence explanation for the rating.
           Provide the website domain.
           IMPORTANT: If you know a stable public URL for the brand's logo (like a Wikimedia Commons SVG), include it in 'logoUrl'.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as CocoaData;

  } catch (error) {
    console.error("Failed to fetch from Gemini, using fallback:", error);
    return FALLBACK_DATA;
  }
};