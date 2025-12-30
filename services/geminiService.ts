import { GoogleGenAI, Type } from "@google/genai";
import { Ingredient, MixtureItem, Matrix, AnalysisData } from "../types";

export const analyzeMixtureWithGemini = async (
  ingredientsList: Ingredient[],
  mixture: MixtureItem[],
  matrix: Matrix,
  availableMatrices: Matrix[] = []
): Promise<AnalysisData | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key provided, falling back to mock data.");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Prepare detailed technical description of the mixture including nutrients and form
    const mixDescription = mixture.map(item => {
      const ing = ingredientsList.find(i => i.id === item.ingredientId);
      if (!ing) return `- Unbekannt: ${item.percentage}%`;
      
      return `- ${ing.name} (Aktuell: ${item.percentage}%)
        Form: ${ing.form}
        Werte: Protein ${ing.protein}%, Faser ${ing.fiber}%, Fett ${ing.fat}%, Asche ${ing.ash}%`;
    }).join('\n');

    // Prepare list of ALL available matrices for comparison
    const availableMatricesDesc = availableMatrices.map(m => 
      `- Name: "${m.name}", Ø: ${m.diameter}mm, Länge: ${m.channelLength}mm, CR: ${m.compressionRatio}, Beschreibung: ${m.description}`
    ).join('\n');

    // Calculate approx total values for the prompt context
    let totalFat = 0;
    let totalFiber = 0;
    
    mixture.forEach(item => {
        const ing = ingredientsList.find(i => i.id === item.ingredientId);
        if(ing) {
            totalFat += (ing.fat * item.percentage) / 100;
            totalFiber += (ing.fiber * item.percentage) / 100;
        }
    });

    const systemInstruction = `Du bist ein Experte für Futtermitteltechnologie und Pelletierung.
    Analysiere die Futtermischung auf ihre Pelletierfähigkeit (Pressbarkeit).
    
    WICHTIG: Gehe von einer Kaltpressung oder fixierten Bedingungen aus. 
    Deine Aufgabe ist es:
    1. Den PFI (Pellet Durability Index) zu bewerten.
    2. EINEN KONKRETEN REZEPTURVORSCHLAG zu errechnen (Tabelle), der die Pelletqualität verbessert.
    
    Verändere die Anteile der gegebenen Rohstoffe leicht, um Fett/Faser/Bindung zu optimieren. Die Summe MUSS 100% ergeben.
    Wenn nötig, füge typische Hilfsstoffe (wie Wasser/Melasse/Lignin) nur hinzu, wenn absolut kritisch.`;

    const prompt = `
      Zusammensetzung der Mischung:
      ${mixDescription}
      
      Grobschätzung Gesamt: ~${totalFat.toFixed(1)}% Fett, ~${totalFiber.toFixed(1)}% Rohfaser.
      
      Aktuell gewählte Matrize:
      ${matrix.name} 
      Durchmesser: ${matrix.diameter}mm
      Presskanallänge: ${matrix.channelLength}mm
      Verhältnis (CR): ${matrix.compressionRatio}

      Verfügbare Matrizen im Inventar (zum Vergleich):
      ${availableMatricesDesc}
      
      ANALYSE-ANFORDERUNGEN:
      1. Analysiere die Pressfähigkeit.
      2. Erstelle eine OPTIMIERTE REZEPTUR (Prozentwerte anpassen für maximalen PFI).
      3. Gib konkrete Handlungsanweisungen.
      
      Antworte strikt im definierten JSON-Format.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "0-100, wobei 100 perfekt pressbar ist" },
            pelletQuality: { type: Type.STRING, enum: ["Perfekt", "Gut", "Kritisch", "Nicht pressbar"] },
            radarData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  A: { type: Type.NUMBER },
                },
                required: ["subject", "A"]
              }
            },
            factors: {
              type: Type.OBJECT,
              properties: {
                moisture: { type: Type.NUMBER },
                fat: { type: Type.NUMBER },
                fiber: { type: Type.NUMBER },
                binding: { type: Type.NUMBER }
              },
              required: ["moisture", "fat", "fiber", "binding"]
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ["success", "warning", "error", "info"] },
                  message: { type: Type.STRING },
                  fix: { type: Type.STRING }
                },
                required: ["type", "message"]
              }
            },
            optimizedRecipe: {
                type: Type.ARRAY,
                description: "Vorschlag für verbesserte Rezeptur, Summe 100%",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        ingredientName: { type: Type.STRING, description: "Name des Rohstoffs" },
                        currentPercentage: { type: Type.NUMBER },
                        recommendedPercentage: { type: Type.NUMBER },
                        reason: { type: Type.STRING, description: "Kurzer Grund für die Änderung (z.B. 'Mehr Bindung')" }
                    },
                    required: ["ingredientName", "currentPercentage", "recommendedPercentage", "reason"]
                }
            },
            summary: { type: Type.STRING }
          },
          required: ["score", "pelletQuality", "radarData", "factors", "recommendations", "optimizedRecipe", "summary"]
        }
      }
    });

    const text = response.text;
    if (!text) {
        console.error("Gemini Response Status:", JSON.stringify(response, null, 2));
        throw new Error("Empty response from Gemini");
    }
    
    const data = JSON.parse(text);
    // Add fullMark for Radar Chart compatibility if missing
    data.radarData = data.radarData.map((d: any) => ({ ...d, fullMark: 100 }));
    
    return data as AnalysisData;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback to mock data on error so the app doesn't crash visually
    return null;
  }
};