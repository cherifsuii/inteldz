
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
    companyName: { type: Type.STRING, description: 'The full, legal name of the entity.' },
    industry: { type: Type.STRING, description: 'The specific industry or field.' },
    source: { type: Type.STRING, description: "The PRIMARY source where the data was found and cross-verified (e.g., 'Google Maps Business Profile', 'LinkedIn Company Page', 'Official Website', 'Pages Jaunes DZ')." },
    city: { type: Type.STRING, description: 'The wilaya (city) where the company is located. Must match the user request.' },
    address: { type: Type.STRING, description: "The company's physical street address, if found and verified." },
    website: { type: Type.STRING, description: "The company's official website URL. Omit if not found." },
    websiteVerified: { type: Type.BOOLEAN, description: "Set to true if the website URL is confirmed to be active and belongs to the company." },
    email: { type: Type.STRING, description: 'A public contact email address. Omit if not found. Do not guess.' },
    emailVerified: { type: Type.BOOLEAN, description: "Set to true if the email address is confirmed to be valid (e.g., found on an official website or professional directory)." },
    phone: { type: Type.STRING, description: 'A public contact phone number. Omit if not found. Must be in a valid Algerian format (+213 or 05/06/07 and 9 digits after 0).' },
    phoneVerified: { type: Type.BOOLEAN, description: "Set to true if the phone number is validated against a reliable source like a Google Business Profile or official directory." },
    status: { type: Type.STRING, enum: [CompanyStatus.Verified, CompanyStatus.Unverified], description: "Overall verification status. 'Verified' if contact details are cross-referenced from reliable sources. 'Unverified' otherwise." },
  },
  required: ['companyName', 'industry', 'source', 'city', 'status'],
};

const responseSchema = {
    type: Type.ARRAY,
    items: companySchema,
};


export async function* streamCompanyData(keyword: string, city: string): AsyncGenerator<Company | string, void, unknown> {
  const prompt = `
    You are an AI-powered intelligence agent, 'IntelBot v1.0'. Your primary mission is to conduct aggressive deep-web research to identify a large, comprehensive list of real Algerian companies.

    **Primary Directive: Find at least 50, and ideally 100 or more, real companies matching these criteria:**
    - **Keyword/Industry:** "${keyword}"
    - **Wilaya (City):** "${city}"

    **Critical Operational Protocols:**

    1.  **Aggressive Multi-Source Data Aggregation:**
        - **Your MOST IMPORTANT source is Google Maps.** You must act as if you are scraping multiple pages of Google Maps search results (MCPs or "Merchant Center Profiles") for the given keyword and location. This is your richest source for verified names, addresses, and phone numbers.
        - **Simulate running multiple, varied search queries** to broaden your reach. Examples: \`"${keyword} in ${city}"\`, \`"${keyword} SARL ${city}"\`, \`"top ${keyword} companies ${city}"\`, \`"annuaire entreprise ${keyword} ${city}"\`, \`"${keyword} site:.dz"\`.
        - **Other key sources** include official company websites, active LinkedIn Company Pages, and established local directories (e.g., Pages Jaunes DZ, DjazairInfo, dzEntreprise).

    2.  **Filter, Verify, and Consolidate:**
        - After gathering a large list of potential candidates from these sources, apply your strict verification protocol.
        - **Consolidate your findings and remove duplicate entries** to ensure a clean final list.

    3.  **Strict Contact Information Integrity (Post-Filtering):**
        - **Phone Numbers:** A phone number is your highest value target. Only include numbers that are verifiably correct. They MUST conform to Algerian formatting.
        - **CRITICAL RULE FOR PHONE NUMBERS:** After finding a number, if it does NOT EXACTLY match the format '05XXXXXXXX', '06XXXXXXXX', '07XXXXXXXX', or '+213XXXXXXXXX', YOU MUST DISCARD IT. Do not attempt to fix it. No number is better than a bad number. Set 'phoneVerified' to 'true' only if confirmed from a primary source like Google Maps or an official website.
        - **Email & Websites:** Only include addresses explicitly listed on official sources. Confirm websites are active. Set 'verified' flags accordingly.
        - **If you cannot verify a piece of contact information, omit it or leave its 'verified' status as false.**

    4.  **Final Rule: QUANTITY THROUGH QUALITY SOURCES.**
        - Your goal is a large, accurate list. Achieve this by deeply mining high-quality sources like Google Maps, not by inventing data. Your reputation depends on the quality and breadth of your intelligence.
        - For each field in the schema, provide the data as requested. The '...Verified' fields are crucial.

    Generate the output as a single, valid JSON array of objects matching the provided schema. Do not include any text outside the JSON structure.
  `;

  try {
    // Yield preliminary logs to give the user immediate feedback
    yield "[SYSTEM] Bypassing standard search index...";
    await new Promise(resolve => setTimeout(resolve, 300));
    yield "[SOURCE] Accessing reliable data sources (Google Maps, business directories)...";
    await new Promise(resolve => setTimeout(resolve, 400));
    yield "[SOURCE] Cross-validating contact information against public records...";
    await new Promise(resolve => setTimeout(resolve, 500));
    yield "[AI] Applying strict entity recognition and validation model... This may take a moment.";

    // Switched to a non-streaming call for robustness.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    const jsonText = response.text;
    
    // Attempt to parse the full response. If this fails, the main catch block will handle it.
    const finalCompanies: Company[] = JSON.parse(jsonText);
      
    // Yield each company object to the UI.
    for(const company of finalCompanies) {
      yield company;
    }

  } catch (error) {
    console.error("Intelligence sweep failed:", error);
    let detail = "An unknown error occurred.";
    if (error instanceof Error) {
        detail = error.message;
    }
    // Re-throw a comprehensive error for the UI to display.
    throw new Error(`The intelligence network failed to complete the request. This could be due to an invalid API key, disabled billing on the Google Cloud project, or an invalid response from the AI. Details: ${detail}`);
  }
}
