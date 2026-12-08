import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { CATALOGUE, CATALOGUE_ID_SET } from "@/lib/catalogue";
import { DEPARTMENTS, OCCASIONS } from "@/lib/taxonomy";
import { validateAnalysisResponse, validateStylistResponse } from "@/lib/validation";
import { createGeminiClient, mapGeminiError, withTimeout } from "@/lib/gemini";

const STYLIST_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    combinations: {
      type: Type.ARRAY,
      description: "2 to 3 complete outfit combinations using only catalogue product IDs.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          itemIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          stylingTip: { type: Type.STRING },
        },
        required: ["title", "description", "itemIds", "stylingTip"],
      },
    },
    colorAdvice: {
      type: Type.STRING,
      description: "Concise color pairing and contrast guidance tailored to the uploaded outfit.",
    },
    budgetAlternatives: {
      type: Type.ARRAY,
      description: "1 to 3 budget-friendly swap suggestions using only catalogue product IDs.",
      items: {
        type: Type.OBJECT,
        properties: {
          originalItemId: { type: Type.STRING },
          alternativeId: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ["originalItemId", "alternativeId", "reason"],
      },
    },
  },
  required: ["combinations", "colorAdvice", "budgetAlternatives"],
};

export async function POST(request) {
  const client = createGeminiClient();
  if (!client.ok) {
    return NextResponse.json(
      {
        error:
          "AI stylist is unavailable because GEMINI_API_KEY is not configured on the server.",
      },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const analysisCheck = validateAnalysisResponse(body?.analysis);
  if (!analysisCheck.ok || !analysisCheck.data.isOutfit) {
    return NextResponse.json(
      { error: "Valid outfit analysis is required before calling the stylist." },
      { status: 400 }
    );
  }

  const occasion =
    typeof body?.occasion === "string" && OCCASIONS.includes(body.occasion)
      ? body.occasion
      : "everyday";

  const department =
    typeof body?.department === "string" && DEPARTMENTS.includes(body.department)
      ? body.department
      : "all";

  const budget = Number(body?.budget);
  if (!Number.isFinite(budget) || budget < 500 || budget > 200000) {
    return NextResponse.json(
      { error: "Please provide a valid INR budget between 500 and 200,000." },
      { status: 400 }
    );
  }

  const note =
    typeof body?.note === "string" ? body.note.trim().slice(0, 240) : "";

  const deptPool =
    department === "all"
      ? CATALOGUE
      : CATALOGUE.filter(
          (item) => item.department === department || item.department === "unisex"
        );

  const withinBudget = deptPool.filter((item) => item.priceInr <= budget);
  const eligible =
    withinBudget.length >= 6
      ? withinBudget
      : [...deptPool].sort((a, b) => a.priceInr - b.priceInr).slice(0, 14);

  const compactCatalogue = eligible.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    colors: item.colors,
    styles: item.styles,
    priceInr: item.priceInr,
    department: item.department,
  }));

  const prompt = [
    "You are a senior personal fashion stylist.",
    `Occasion: ${occasion}`,
    `Total Budget (INR): ${budget}`,
    note ? `User Note: ${note}` : "User Note: None",
    `Uploaded Outfit Analysis: ${JSON.stringify(analysisCheck.data)}`,
    `Eligible Catalogue Items (use ONLY these exact 'id' strings): ${JSON.stringify(
      compactCatalogue
    )}`,
    "Return 2 to 3 outfit combinations referencing ONLY valid 'id' values from Eligible Catalogue Items, practical colorAdvice, and 1 to 3 budgetAlternatives referencing ONLY valid 'id' values.",
  ].join("\n\n");

  try {
    const response = await withTimeout(
      client.ai.models.generateContent({
        model: client.model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: STYLIST_SCHEMA,
          temperature: 0.4,
        },
      })
    );

    if (!response?.text) {
      return NextResponse.json(
        { error: "AI stylist returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    let parsed;
    try {
      parsed = JSON.parse(response.text);
    } catch {
      return NextResponse.json(
        { error: "AI stylist returned malformed JSON. Please try again." },
        { status: 502 }
      );
    }

    const validated = validateStylistResponse(parsed, CATALOGUE_ID_SET);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 502 });
    }

    return NextResponse.json(validated.data, { status: 200 });
  } catch (error) {
    const mapped = mapGeminiError(error);
    return NextResponse.json({ error: mapped.error }, { status: mapped.status });
  }
}
