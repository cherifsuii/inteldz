
import { GoogleGenAI, Type } from "@google/genai";
import type { Company } from '../types';
import { CompanyStatus } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const companySchema = {
  type: Type.OBJECT,
  properties: {
    companyName: { type: Type.STRING, description: 'The full, legal name of the company.' },
    industry: { type: Type.STRING, description: 'The specific industry or field the company operates in.' },
    source: { type: Type.STRING, description: "The most reliable source from your training data where this information was found (e.g., 'Official Website', 'Public Business Registry')." },
    city: { type: Type.STRING, description: 'The wilaya (city) where the company is located. This must match the location specified in the user request.' },
    address: { type: Type.STRING, description: "The company's physical street address. Omit this field if the address is not available or cannot be verified from a reliable source in your training data." },
    website: { type: Type.STRING, description: "The company's official website URL. Omit if not found or if the website appears inactive." },
    websiteVerified: { type: Type.BOOLEAN, description: "Set to true only if you have high confidence from your training data that the URL is the company's active, official domain." },
    email: { type: Type.STRING, description: 'A public contact email address. Omit if not found. Do not generate or guess emails.' },
    emailVerified: { type: Type.BOOLEAN, description: "Set to true only if the email is explicitly listed on a highly reliable source like an official website." },
    phone: { type: Type.STRING, description: 'A public contact phone number. It must be a valid Algerian format. Omit if not found.' },
    phoneVerified: { type: Type.BOOLEAN, description: "Set to true only if the phone number's validity is confirmed by a reliable source in your training data." },
    status: { type: Type.STRING, enum: [CompanyStatus.Verified, CompanyStatus.Unverified], description: "Set to 'Verified' if you can confidently cross-reference the company's existence and key contact details from multiple, high-quality sources in your training data. Otherwise, set to 'Unverified'." },
  },
  required: ['companyName', 'industry', 'source', 'city', 'status'],
};

const responseSchema = {
    type: Type.ARRAY,
    items: companySchema,
};

export async function getCompanyData(keyword: string, city: string): Promise<Company[]> {
  const prompt = `
    You are an AI assistant specializing in business intelligence. Your task is to provide a list of real Algerian companies based on your training data.

    **Request:**
    - **Keyword/Industry:** "${keyword}"
    - **Wilaya (City):** "${city}"

    **Instructions:**

    1.  **Consult Your Knowledge Base:** Access your internal training data to find Algerian companies matching the user's request. Do not simulate real-time web searches. Your response must be based on information you have already been trained on.
    2.  **Prioritize Accuracy:** Focus on providing accurate, verifiable information. It is better to return fewer, high-quality results than a long list of speculative or incorrect data. Do not invent or hallucinate company details.
    3.  **Data Integrity:**
        - **Contact Information:** Only include phone numbers, emails, and websites if they are present in reliable sources within your training data. Do not guess or fabricate this information.
        - **Phone Numbers:** Ensure any phone number provided strictly adheres to a valid Algerian format (e.g., starting with +213, 05, 06, or 07). If a number is in an invalid format, omit it.
        - **Verification:** Set the '...Verified' fields to 'true' only when you have high confidence in the data's accuracy based on strong indicators from your knowledge base.
    4.  **Source Attribution:** For the 'source' field, cite the most credible type of source from your training data (e.g., 'Public Business Registry', 'Official Website').

    Generate the output as a single, valid JSON array of objects that strictly follows the provided schema. Do not include any text, conversational filler, or explanations outside of the JSON structure.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    const jsonText = response.text;
    const companies: Company[] = JSON.parse(jsonText);
    return companies;

  } catch (error)
   {
    console.error("AI data generation failed:", error);
    let detail = "An unknown error occurred.";
    if (error instanceof Error) {
        detail = error.message;
    }
    throw new Error(`The AI model failed to generate a valid response. This could be due to an invalid API key, disabled billing on the Google Cloud project, or a network issue. Details: ${detail}`);
  }
}
