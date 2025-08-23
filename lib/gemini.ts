const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export interface ProcessedContent {
  headline: string;
  subheadline: string;
  summary: string;
  bulletPoints: string[];
  tags: string[];
  entities: string[];
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  readingTime: number; // in minutes
  paywalled: boolean;
}

export async function processArticleWithGemini(articleContent: string | undefined): Promise<ProcessedContent | null> {
  if (!GEMINI_API_KEY) {
    console.error("Gemini API key is not configured.");
    // Return a default structure or null if no key is present
    return null;
  }

  if (!articleContent || articleContent.trim().length < 100) {
    // Don't process empty or very short content
    return null;
  }

  // A more robust prompt to guide the model
  const prompt = `
    Analyze the following news article content and provide the following information in a valid JSON object format.
    Your response MUST be only the JSON object, with no surrounding text, comments, or markdown formatting like \`\`\`json.

    The JSON object must have these exact keys and data types:
    - "headline": (string) A short, engaging headline (max 70 characters).
    - "subheadline": (string) A concise subheadline (max 140 characters).
    - "summary": (string) A summary of exactly 2 sentences.
    - "bulletPoints": (string[]) An array of exactly 3 key bullet points.
    - "tags": (string[]) An array of relevant tags.
    - "entities": (string[]) An array of key entities (people, places, organizations).
    - "sentiment": (string) The overall sentiment: 'Positive', 'Negative', or 'Neutral'.
    - "readingTime": (number) An estimated reading time in minutes.
    - "paywalled": (boolean) A determination of whether the article seems to be behind a paywall based on its content (e.g., mentions of "subscribe to read more").

    Article Content (first 15,000 characters):
    ---
    ${articleContent.substring(0, 15000)}
    ---
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        // Add safety settings to reduce chances of getting blocked content
        safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
        ],
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Gemini API request failed:", response.status, errorBody);
      return null;
    }

    const data = await response.json();

    if (!data.candidates || !data.candidates[0].content || !data.candidates[0].content.parts[0].text) {
        console.error("Invalid response structure from Gemini API:", data);
        return null;
    }

    // Extract the JSON string from the response, being robust to potential markdown
    const jsonString = data.candidates[0].content.parts[0].text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    const processedContent: ProcessedContent = JSON.parse(jsonString);
    return processedContent;

  } catch (error) {
    console.error("Error processing article with Gemini:", error);
    return null;
  }
}
