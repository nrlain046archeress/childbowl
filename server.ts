import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI client (lazy load checked in active endpoints)
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined. Please check your system configuration.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// API endpoint for Personalized Meal Recommendations & Nutrition Guidance
app.post("/api/recommend", async (req, res) => {
  try {
    const { childName, age, preferences, allergies, goal } = req.body;
    
    // Validate inputs
    if (!age) {
      return res.status(400).json({ error: "Child's age is required" });
    }

    const ai = getAiClient();
    
    const prompt = `
      You are ChildBowl, an expert pediatric nutritionist.
      Generate a highly nutritive, complete daily meal plan with age-specific portion guidance for a child:
      Name: ${childName || "the child"}
      Age: ${age} years old
      Food Preferences: ${preferences || "No specific preference, general healthy meals"}
      Allergies/Avoid: ${allergies || "None"}
      Nutritional Goal: ${goal || "General balanced development"}

      Requirements:
      1. Tailor portions precisely for a child of age ${age} years.
      2. Suggest age-friendly foods that are easy to eat and chew.
      3. For each meal (Breakfast, Lunch, Dinner, Snack), provide name, details, ingredients list with quantities, calories, and visual aesthetic description.
      4. Provide general advice / portion guide explanation.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["breakfast", "lunch", "dinner", "snack", "portionGuidanceSummary"],
          properties: {
            breakfast: {
              type: Type.OBJECT,
              required: ["title", "calories", "protein", "carbs", "fats", "ingredients", "instructions", "description"],
              properties: {
                title: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fats: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING, description: "Small visual summary or child presentation tip" }
              }
            },
            lunch: {
              type: Type.OBJECT,
              required: ["title", "calories", "protein", "carbs", "fats", "ingredients", "instructions", "description"],
              properties: {
                title: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fats: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING }
              }
            },
            dinner: {
              type: Type.OBJECT,
              required: ["title", "calories", "protein", "carbs", "fats", "ingredients", "instructions", "description"],
              properties: {
                title: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fats: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING }
              }
            },
            snack: {
              type: Type.OBJECT,
              required: ["title", "calories", "protein", "carbs", "fats", "ingredients", "instructions", "description"],
              properties: {
                title: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fats: { type: Type.STRING },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING }
              }
            },
            portionGuidanceSummary: {
              type: Type.STRING,
              description: "Expert nutrition tip summarizing portion ratios and main nutrients needed for a child of age " + age
            }
          }
        }
      }
    });

    const recommendationData = JSON.parse(response.text || "{}");
    res.json(recommendationData);
  } catch (error: any) {
    console.error("Error in AI recommendation API:", error);
    res.status(500).json({
      error: "Could not generate meal recommendations.",
      details: error.message
    });
  }
});

// API endpoint for Picky Eater Suggestion Engine
app.post("/api/refuse-food", async (req, res) => {
  try {
    const { age, refusedFood, preferences } = req.body;
    if (!refusedFood) {
      return res.status(400).json({ error: "Please describe what food your child is refusing." });
    }

    const ai = getAiClient();
    
    const prompt = `
      You are ChildBowl, a sympathetic, highly innovative pediatric meal specialist helper.
      A child (Age: ${age || "toddler"} years old, Preferences: ${preferences || "all rounder"}) is currently refusing to eat/drink: "${refusedFood}".
      Provide:
      1. A sensory diagnosis of why they might refuse it (texture, taste, visual, aroma).
      2. 3 highly appealing, parent-vetted alternatives or clever ingredient substitutions.
      3. Fun sensory hacking or visual styling techniques (e.g., molding, friendly visual shapes, pairing with dips, fun utensils) to make the healthy alternative food a game.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["diagnosis", "alternatives", "sensoryGameHacks"],
          properties: {
            diagnosis: { type: Type.STRING, description: "Sensory analysis of why this age group refuses this specific food" },
            alternatives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["name", "whyItWorks", "quickRecipeIngredients", "portionRecommendation"],
                properties: {
                  name: { type: Type.STRING, description: "Substitution food item or replacement dish" },
                  whyItWorks: { type: Type.STRING, description: "Why this alternative is sensory-safe and holds similar nutrition values" },
                  quickRecipeIngredients: { type: Type.STRING, description: "Quick outline of how to assemble/cook" },
                  portionRecommendation: { type: Type.STRING, description: "Portion suggestion" }
                }
              }
            },
            sensoryGameHacks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of actionable games, shapes creation, custom dipping ideas, or plate stories"
            }
          }
        }
      }
    });

    const suggestions = JSON.parse(response.text || "{}");
    res.json(suggestions);
  } catch (error: any) {
    console.error("Error in AI Picky Eater Substitution Engine API:", error);
    res.status(500).json({
      error: "Could not fetch picky eater alternatives.",
      details: error.message
    });
  }
});

// API endpoint for premium reports generation
app.post("/api/premium-summary-report", async (req, res) => {
  try {
    const { childName, age, growthLogs, mealLogs, targetGrowthGoal } = req.body;
    
    const ai = getAiClient();

    const prompt = `
      You are ChildBowl's Senior Pediatric Analytics AI.
      Create a detailed premium automated report summarizing this child's long-term nutrition tracker records and physical growth progress.
      
      Child Info:
      - Name: ${childName || "the child"}
      - Age: ${age || "Unknown"} years old
      - Goal: ${targetGrowthGoal || "Balanced, steady growth"}

      Growth Logs Data (Height & Weight timeline):
      ${JSON.stringify(growthLogs || [])}

      Meal Intake Logs Data:
      ${JSON.stringify(mealLogs || [])}

      Provide your analysis:
      1. Detailed analysis of growth progress (BMI evaluation and consistency of growth).
      2. Detailed review of their real food intake variety (Variety index, macro distribution, and missing food groups).
      3. Practical pediatric recommendation summary for their target goal.
      4. A personalized heart-warming encouraging "Certificate of Growth and Nutrition progress" with cute parenting awards.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["growthAnalysis", "intakeVibeCheck", "practicalTips", "growthAwardCertificate"],
          properties: {
            growthAnalysis: { type: Type.STRING, description: "Multi-sentence professional analysis of physical tracking progression" },
            intakeVibeCheck: { type: Type.STRING, description: "Evaluation of meal categories registered, nutrient diversity, calories balance" },
            practicalTips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific pediatric actionable suggestions" },
            growthAwardCertificate: {
              type: Type.OBJECT,
              required: ["awardTitle", "certMessage", "cuteNutritionalBadge"],
              properties: {
                awardTitle: { type: Type.STRING, description: "Creative child food award e.g. 'Golden Broccoli Champion' or 'Super Sprout Athlete'" },
                certMessage: { type: Type.STRING, description: "Congratulatory message to parents for proactive feeding" },
                cuteNutritionalBadge: { type: Type.STRING, description: "Short cute emoji or descriptive badge name" }
              }
            }
          }
        }
      }
    });

    const report = JSON.parse(response.text || "{}");
    res.json(report);
  } catch (error: any) {
    console.error("Error in AI premium report generation:", error);
    res.status(500).json({
      error: "Could not generate premium progress summary analysis.",
      details: error.message
    });
  }
});

// Setup Vite Dev Server / Static Assets handling
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ChildBowl full-stack server running at http://0.0.0.0:${PORT}`);
  });
};

startServer();
