import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { CATEGORIES, COLORS, PATTERNS, STYLES } from "@/lib/taxonomy";
import { validateAnalysisResponse, validateImagePayload } from "@/lib/validation";
import { createGeminiClient, mapGeminiError, withTimeout } from "@/lib/gemini";

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isOutfit: {
      type: Type.BOOLEAN,
      description:
        "True if the image clearly shows clothing, an outfit, footwear, or fashion accessories worn or laid out. False for landscapes, animals, documents, food, or non-fashion subjects.",
    },
    items: {
      type: Type.ARRAY,
      description: "Detected clothing and accessory items in the outfit.",
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, enum: CATEGORIES },
          colors: {
            type: Type.ARRAY,
            items: { type: Type.STRING, enum: COLORS },
          },
          pattern: { type: Type.STRING, enum: PATTERNS },
          styles: {
            type: Type.ARRAY,
            items: { type: Type.STRING, enum: STYLES },
          },
        },
        required: ["category", "colors", "pattern", "styles"],
      },
    },
    aesthetics: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2 to 4 concise overall aesthetic descriptors.",
    },
    occasions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2 to 4 suitable occasions for this outfit.",
    },
  },
  required: ["isOutfit", "items", "aesthetics", "occasions"],
};

export async function POST(request) {
  const client = createGeminiClient();
  if (!client.ok) {
    return NextResponse.json(
      {
        error:
          "AI analysis is unavailable because GEMINI_API_KEY is not configured on the server.",
      },
      { status: 503 }
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form request." },
      { status: 400 }
    );
  }

  const file = formData.get("image");
  if (!file || typeof file === "string") {
    return NextResponse.json(
      { error: "Please upload an image file." },
      { status: 400 }
    );
  }

  const fileCheck = validateImagePayload({
    mimeType: file.type,
    size: file.size,
  });
  if (!fileCheck.ok) {
    return NextResponse.json({ error: fileCheck.error }, { status: 400 });
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString("base64");

    const response = await withTimeout(
      client.ai.models.generateContent({
        model: client.model,
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: file.type,
            },
          },
          "Analyze this image as a fashion editor. First decide if it shows an outfit or clothing/fashion items (isOutfit). If it does not, set isOutfit to false and items to []. If it does, list each visible garment or accessory using only the allowed taxonomy values for category, colors, pattern, and styles, plus concise aesthetics and occasions.",
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: ANALYSIS_SCHEMA,
          temperature: 0.2,
        },
      })
    );

    if (!response?.text) {
      return NextResponse.json(
        { error: "AI returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(response.text);
    } catch {
      return NextResponse.json(
        { error: "AI returned malformed JSON. Please try again." },
        { status: 502 }
      );
    }

    const validated = validateAnalysisResponse(parsedJson);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 502 });
    }

    if (!validated.data.isOutfit) {
      return NextResponse.json(
        {
          isOutfit: false,
          error:
            "This photo does not appear to show an outfit or clothing item. Please upload a clearer outfit photo.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json(validated.data, { status: 200 });
  } catch (error) {
    const mapped = mapGeminiError(error);
    return NextResponse.json({ error: mapped.error }, { status: mapped.status });
  }
}
