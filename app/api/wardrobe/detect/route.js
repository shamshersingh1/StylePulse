import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { COLORS, SEASONS, WARDROBE_CATEGORIES } from "@/lib/taxonomy";
import {
  validateImagePayload,
  validateWardrobeDetectResponse,
} from "@/lib/validation";
import { createGeminiClient, mapGeminiError, withTimeout } from "@/lib/gemini";

const WARDROBE_DETECT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: {
      type: Type.STRING,
      description: "Concise garment name, e.g., 'Ivory Linen Shirt' (max 80 chars).",
    },
    category: {
      type: Type.STRING,
      enum: WARDROBE_CATEGORIES,
      description: "Best wardrobe category for the primary garment.",
    },
    color: {
      type: Type.STRING,
      enum: COLORS,
      description: "Dominant colour of the garment.",
    },
    season: {
      type: Type.STRING,
      enum: SEASONS,
      description: "Best season or all-season suitability.",
    },
    clothingType: {
      type: Type.STRING,
      description: "Specific clothing type, e.g., 'button-down shirt', 'midi dress'.",
    },
  },
  required: ["name", "category", "color", "season", "clothingType"],
};

export async function POST(request) {
  const client = createGeminiClient();
  if (!client.ok) {
    return NextResponse.json(
      {
        error:
          "AI wardrobe detection is unavailable because GEMINI_API_KEY is not configured on the server. You can still add the piece manually.",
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
      { error: "Please upload an image of a single clothing item." },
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
          "Identify the single primary clothing or accessory item in this image for a personal wardrobe. Return a concise name, the best wardrobe category, the dominant colour, the best season, and a short clothing type using only the allowed schema values.",
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: WARDROBE_DETECT_SCHEMA,
          temperature: 0.2,
        },
      })
    );

    if (!response?.text) {
      return NextResponse.json(
        { error: "AI returned an empty response. Please fill the details manually." },
        { status: 502 }
      );
    }

    let parsed;
    try {
      parsed = JSON.parse(response.text);
    } catch {
      return NextResponse.json(
        { error: "AI returned malformed JSON. Please fill the details manually." },
        { status: 502 }
      );
    }

    const validated = validateWardrobeDetectResponse(parsed);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 502 });
    }

    return NextResponse.json(validated.data, { status: 200 });
  } catch (error) {
    const mapped = mapGeminiError(error);
    return NextResponse.json({ error: mapped.error }, { status: mapped.status });
  }
}
