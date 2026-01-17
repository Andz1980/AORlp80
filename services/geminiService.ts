
import { GoogleGenAI, Type } from "@google/genai";
import { Ingredient, MixtureItem, Matrix, AnalysisData } from "../types";

export const analyzeMixtureWithGemini = async (
  ingredientsList: Ingredient[],
  mixture: MixtureItem[],
  matrix: Matrix,
  availableMatrices: Matrix[] = [],
  processParams: { throughput: number; waterInjection: number; plannedQuantity: number; monthlyProduction?: number } = { throughput: 1, waterInjection: 0, plannedQuantity: 1000 }
): Promise<AnalysisData | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const kgPerHour = processParams.throughput * 1000;
    const addedMoisturePercent = kgPerHour > 0 ? (processParams.waterInjection / kgPerHour) * 100 : 0;
    
    // Helper to compact ingredient string
    // Format: Name(Form,d50,XP,XF,XL,XA)
    const compactIng = (i: Ingredient) => 
      `${i.name}(${i.formType},d50:${i.d50||0}mm,XP:${i.protein},XF:${i.fiber},XL:${i.fat},XA:${i.ash})`;

    // 1. Describe Mixture (Essential Data Only)
    const mixDescription = mixture.map(item => {
      const ing = ingredientsList.find(i => i.id === item.ingredientId);
      if (!ing) return `- ? ${item.percentage}%`;
      return `- ${item.percentage}% ${compactIng(ing)}`;
    }).join('\n');

    // 2. Describe Inventory (Exclude items already in mixture to save tokens)
    // Only send what's needed for "Optimization" suggestions
    const inventoryDescription = ingredientsList
      .filter(i => !mixture.find(m => m.ingredientId === i.id))
      .map(i => compactIng(i))
      .join('\n');

    // 3. Describe Alternate Matrices (Exclude current one)
    const availableMatricesDesc = availableMatrices
      .filter(m => m.id !== matrix.id)
      .map(m => `"${m.name}"(Ø:${m.diameter}mm,L:${m.channelLength}mm,CR:${m.compressionRatio}, ${m.rollerType || 'Cylindrical'})`)
      .join('\n');

    const rollerPhysics = matrix.rollerType === 'Conical' 
        ? `Achtung: Anlage läuft mit KONISCHEN Kollern (Kronische Koller).
           - KINEMATIK: Die Kegelform kompensiert die Geschwindigkeitsdifferenz zwischen Innen- und Außenradius.
           - FOLGE: Deutlich weniger Scherung (Skid) im Teppich als bei zylindrischen Kollern.
           - VORTEIL: Material wird überrollt statt zerrieben. Höhere Traktion.
           - BEWERTUNG: Du darfst bei Fett (XL) und Faserstruktur etwas toleranter sein, da das Schlupfrisiko geringer ist.`
        : `Achtung: Anlage läuft mit ZYLINDRISCHEN Kollern.
           - KINEMATIK: Massive Geschwindigkeitsdifferenz am Außenradius.
           - FOLGE: Extremer "Skid-Effekt" (Scherung). Material wird zermahlen.
           - RISIKO: Hohes Schlupfrisiko bei Fett > 2.5%.`;

    const systemInstruction = `Du bist ein spezialisierter Verfahrenstechniker für **Flachmatrizen-Pressen (Flat Die Pellet Mills)** im Trockenverfahren.
    
    WICHTIGE KINEMATIK (Mental Model):
    **Typ: Matrize steht FEST (statisch), Kollerkopf DREHT SICH.**
    
    WALZEN-GEOMETRIE:
    ${rollerPhysics}

    PHYSIKALISCHE GRUNDLAGEN (Flat Die):
    1. **Skid-Effekt (Scherung):**
       - Bei zylindrischen Walzen: Außenweg > Innenweg bei gleicher Drehzahl = Reibung/Scherung.
       - Bei konischen Walzen: Geometrie angepasst = Rollreibung (gut).
    
    2. **Fett-Toleranz:**
       - Flachmatrize + Zylindrisch = Fettlimit ca. 2.5-3.0% (sonst "Aquaplaning").
       - Flachmatrize + Konisch = Fettlimit ca. 3.5-4.0% (bessere Traktion).

    3. **Thermische Genese:**
       - Reibungswärme entsteht durch das Überrollen.
       - Konische Walzen erzeugen WENIGER Reibungswärme als zylindrische (weniger Scherarbeit).

    AUFGABEN & REGELN:
    1. **Score Berechnung:** Berücksichtige die Walzenart. Wenn Konisch, sei gnädiger beim Score bzgl. Fettgehalt.
    2. **Schlupf-Analyse:** Wenn Fett (XL) hoch ist und Walzen Zylindrisch sind -> ALARM. Wenn Konisch -> WARNUNG.
    3. **Matrizen-Check:** Prüfe CR (L/D).
    4. **Optimierung:** Empfiehlt Strukturkomponenten (Faser), um den "Grip" zu erhöhen.

    Antworte strikt im JSON Format.`;

    const prompt = `
    A) REZEPTUR (Trockenmischung):
    ${mixDescription}
    
    B) MATRIZE (Statisch / Feststehend):
    ${matrix.name} (Ø:${matrix.diameter}mm, L:${matrix.channelLength}mm, CR:${matrix.compressionRatio})
    Walzentyp: ${matrix.rollerType || 'Cylindrical'}
    
    C) ALTERNATIVE WERKZEUGE:
    ${availableMatricesDesc || "Keine"}

    D) PROZESSDATEN (Flat Die):
    - Durchsatz: ${processParams.throughput} t/h
    - Chargengröße: ${processParams.plannedQuantity} kg
    - Wasserzugabe am Mischer: ${processParams.waterInjection} L/h (~${addedMoisturePercent.toFixed(1)}% Zusatzfeuchte)

    E) VERFÜGBARES LAGER (für Optimierung):
    ${inventoryDescription || "Keine weiteren Rohstoffe"}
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
            score: { type: Type.NUMBER, description: "Pressfähigkeits-Index 0-100" },
            pelletQuality: { type: Type.STRING, enum: ["Perfekt", "Gut", "Kritisch", "Nicht pressbar"] },
            radarData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  A: { type: Type.NUMBER, description: "Wert 0-100" },
                }
              }
            },
            factors: {
              type: Type.OBJECT,
              properties: {
                moisture: { type: Type.NUMBER, description: "Gesamtfeuchte in %" },
                fat: { type: Type.NUMBER, description: "Gesamtfett in %" },
                fiber: { type: Type.NUMBER, description: "Gesamtfaser in %" },
                binding: { type: Type.NUMBER, description: "Bindekraft 0-10" }
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ["success", "warning", "error", "info"] },
                  message: { type: Type.STRING },
                  fix: { type: Type.STRING, nullable: true }
                }
              }
            },
            betterMatrixId: { type: Type.STRING, nullable: true },
            betterMatrixReason: { type: Type.STRING, nullable: true },
            optimizedRecipe: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        ingredientName: { type: Type.STRING },
                        currentPercentage: { type: Type.NUMBER },
                        recommendedPercentage: { type: Type.NUMBER },
                        reason: { type: Type.STRING },
                        isNew: { type: Type.BOOLEAN, nullable: true }
                    }
                }
            },
            summary: { type: Type.STRING }
          },
          required: ["score", "pelletQuality", "radarData", "factors", "recommendations", "optimizedRecipe", "summary"]
        }
      }
    });

    const data = JSON.parse(response.text);
    // Ensure fullMark is set for radar chart compatibility
    data.radarData = data.radarData.map((d: any) => ({ ...d, fullMark: 100 }));
    return data as AnalysisData;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return null;
  }
};
