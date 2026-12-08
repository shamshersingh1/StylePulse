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
  console.log(
    "[analyze-debug] config " +
      JSON.stringify({
        hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
        model: client.model,
      })
  );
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

    const finishReason = response?.candidates?.[0]?.finishReason ?? null;
    const responseLength = typeof response?.text === "string" ? response.text.length : 0;
    console.log(
      "[analyze-debug] gemini-response " +
        JSON.stringify({
          finishReason,
          responseLength,
          hasText: Boolean(response?.text),
        })
    );

    if (!response?.text) {
      console.log("[analyze-debug] stage-fail " + JSON.stringify({ stage: "empty-response", status: 502 }));
      return NextResponse.json(
        { error: "AI returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(response.text);
    } catch (parseErr) {
      console.log(
        "[analyze-debug] stage-fail " +
          JSON.stringify({
            stage: "json-parse",
            status: 502,
            errorName: parseErr?.name,
            message: parseErr?.message,
          })
      );
      return NextResponse.json(
        { error: "AI returned malformed JSON. Please try again." },
        { status: 502 }
      );
    }

    const validated = validateAnalysisResponse(parsedJson);
    if (!validated.ok) {
      const invalidFields = [];
      if (typeof parsedJson?.isOutfit !== "boolean") invalidFields.push("isOutfit");
      if (!Array.isArray(parsedJson?.items) || parsedJson.items.length === 0) {
        invalidFields.push("items");
      } else {
        parsedJson.items.forEach((it, idx) => {
          if (!it || typeof it !== "object") {
            invalidFields.push(`items[${idx}]`);
            return;
          }
          if (!CATEGORIES.includes(String(it.category || "").trim().toLowerCase())) {
            invalidFields.push(`items[${idx}].category`);
          }
          if (!PATTERNS.includes(String(it.pattern || "").trim().toLowerCase())) {
            invalidFields.push(`items[${idx}].pattern`);
          }
          if (!Array.isArray(it.colors) || it.colors.filter((c) => COLORS.includes(String(c).trim().toLowerCase())).length === 0) {
            invalidFields.push(`items[${idx}].colors`);
          }
          if (!Array.isArray(it.styles) || it.styles.filter((s) => STYLES.includes(String(s).trim().toLowerCase())).length === 0) {
            invalidFields.push(`items[${idx}].styles`);
          }
        });
      }
      console.log(
        "[analyze-debug] stage-fail " +
          JSON.stringify({
            stage: "validation",
            status: 502,
            error: validated.error,
            invalidFields,
          })
      );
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
    const sanitizedMessage =
      typeof error?.message === "string"
        ? error.message.replace(/AIza[0-9A-Za-z_-]+/g, "[REDACTED]")
        : "Unknown error";
    console.log(
      "[analyze-debug] stage-fail " +
        JSON.stringify({
          stage: "gemini-request",
          httpStatus: mapped.status,
          sdkStatus: error?.status ?? error?.statusCode ?? null,
          errorName: error?.name ?? "Error",
          message: sanitizedMessage,
        })
    );
    return NextResponse.json({ error: mapped.error }, { status: mapped.status });
  }
}
