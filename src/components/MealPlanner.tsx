import { useState } from "react";
import { UserAccount, FullMealPlan, MealRecommendation } from "../types";
import { Sparkles, Soup, Clock, ListChecks, CheckCircle2, AlertTriangle, HelpCircle, Utensils, Award } from "lucide-react";

interface MealPlannerProps {
  currentUser: UserAccount | null;
}

export default function MealPlanner({ currentUser }: MealPlannerProps) {
  const [mealPlan, setMealPlan] = useState<FullMealPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedMealTab, setSelectedMealTab] = useState<"breakfast" | "lunch" | "dinner" | "snack">("breakfast");
  const [dietaryPreferenceOverride, setDietaryPreferenceOverride] = useState("");
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Fallback defaults in case user changes parameters
  const childAge = currentUser?.childProfile?.age || 3;
  const childName = currentUser?.childProfile?.name || "your child";
  const childPref = currentUser?.childProfile?.preferences || "None specifically";
  const childAllergies = currentUser?.childProfile?.allergies || "None";
  const childGoal = currentUser?.childProfile?.goal || "Balanced development";

  const fetchMealSuggestions = async () => {
    if (!currentUser) return;
    setLoading(true);
    setErrorNotice(null);
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childName,
          age: childAge,
          preferences: dietaryPreferenceOverride || childPref,
          allergies: childAllergies,
          goal: childGoal
        })
      });
      if (!response.ok) {
        throw new Error("Failed to compile custom recommendation.");
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setMealPlan(data);
    } catch (err: any) {
      console.error(err);
      setErrorNotice(err?.message || "Internal Service is compiling. Please try in a brief moment!");
    } finally {
      setLoading(false);
    }
  };

  const getActiveMealData = (): MealRecommendation | null => {
    if (!mealPlan) return null;
    return mealPlan[selectedMealTab];
  };

  const activeMeal = getActiveMealData();

  return (
    <div className="glass-container rounded-3xl p-6 shadow-xs mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[9px] bg-orange-100 text-orange-850 border border-orange-200/50 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            AI Pediatric Nutritionist
          </span>
          <h3 className="font-extrabold text-slate-900 text-xl tracking-tight mt-2.5">
            Personalized Meal Recommendations
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Generates optimized balance of proteins, fiber, and sensory-friendly texture profiles.
          </p>
        </div>

        <div>
          {currentUser ? (
            <button
              id="btn-generate-meal"
              onClick={fetchMealSuggestions}
              disabled={loading}
              className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 shadow-inner" />
              {loading ? "Generating..." : "Generate Meal Plan"}
            </button>
          ) : (
            <span className="text-xs text-slate-400 font-bold bg-white/45 px-3.5 py-2.5 rounded-xl border border-white/60">
              ✖ Please sign-in above first
            </span>
          )}
        </div>
      </div>

      {currentUser && (
        <div className="mb-4 bg-orange-50/30 p-4 rounded-2xl border border-orange-150/40">
          <p className="text-xs text-slate-700 font-medium">
            🧬 Suggestions formulated with: <strong className="text-slate-900 font-extrabold">{childAge} year old standards</strong>, target goal of <strong className="text-slate-900 font-extrabold">{childGoal}</strong>, allergen safety check: <strong className="text-slate-900 font-extrabold">{childAllergies}</strong>.
          </p>
          <div className="mt-2.5 flex gap-2 items-center">
            <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider shrink-0">Fine-tune taste:</span>
            <input
              id="inp-dietary-override"
              type="text"
              placeholder="e.g., Use pumpkin today, softer food, dairy-free"
              value={dietaryPreferenceOverride}
              onChange={(e) => setDietaryPreferenceOverride(e.target.value)}
              className="w-full text-xs glass-input rounded-xl px-3 py-1.5 text-slate-800 placeholder:text-slate-300"
            />
          </div>
        </div>
      )}

      {errorNotice && (
        <div className="bg-red-50 text-red-800 text-xs p-4 rounded-2xl border border-red-100 flex items-start gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <div>
            <p className="font-bold">Generation notice</p>
            <p className="mt-0.5">{errorNotice}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-4" />
          <h4 className="font-bold text-slate-800 text-sm">Consulting ChildBowl Pediatric Engine</h4>
          <p className="text-xs text-slate-400 mt-1.5 max-w-xs leading-relaxed">
            Reviewing nutritional balance, vitamins density, and safety guidelines for a child of {childAge} years old...
          </p>
        </div>
      )}

      {!loading && !mealPlan && (
        <div className="bg-white/30 backdrop-blur-xs rounded-2xl p-8 text-center border border-dashed border-white/80 shadow-xs">
          <Soup className="w-10 h-10 text-orange-400 mx-auto mb-2" />
          <h4 className="font-bold text-slate-700 text-sm">No Active Meal Suggestion Loaded</h4>
          <p className="text-xs text-slate-400 mt-1">
            Tap "Generate Meal Plan" to formulate tailored recipes containing precise protein & carb guidance for {childName}.
          </p>
        </div>
      )}

      {!loading && mealPlan && (
        <div className="space-y-4 animate-fade-in">
          {/* AGE-SPECIFIC PORTION HIGHLIGHT ADVICE */}
          <div className="bg-gradient-to-r from-orange-50/60 to-amber-50/50 border border-orange-100/50 rounded-2xl p-4 flex gap-3 items-start">
            <Award className="w-6 h-6 text-orange-605 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-slate-800 text-xs font-bold uppercase tracking-wider">Age-Specific Portion & Nutrition Guidance ({childAge} Years)</h4>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">{mealPlan.portionGuidanceSummary}</p>
            </div>
          </div>

          <div className="flex gap-1.5 bg-white/30 p-1 rounded-xl border border-white/60">
            {(["breakfast", "lunch", "dinner", "snack"] as const).map((mealKey) => (
              <button
                key={mealKey}
                id={`tab-meal-${mealKey}`}
                onClick={() => setSelectedMealTab(mealKey)}
                className={`flex-1 text-xs py-2 px-1 rounded-lg capitalize font-bold transition duration-200 cursor-pointer ${
                  selectedMealTab === mealKey
                    ? "bg-orange-500 text-white shadow-xs"
                    : "text-slate-650 hover:bg-white/40"
                }`}
              >
                {mealKey}
              </button>
            ))}
          </div>

          {activeMeal && (
            <div className="space-y-4 mt-2 bg-white/30 backdrop-blur-xs p-5 rounded-2xl border border-white/50">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-lg">{activeMeal.title}</h4>
                  <p className="text-xs text-orange-650 font-bold italic mt-1">{activeMeal.description}</p>
                </div>
                <div className="bg-orange-50/70 px-3.5 py-2 rounded-xl border border-orange-100 text-right shrink-0">
                  <span className="block font-black text-orange-850 text-base leading-none">{activeMeal.calories}</span>
                  <span className="text-[8.5px] text-orange-600 font-extrabold uppercase tracking-wider block mt-1">Calories (Est)</span>
                </div>
              </div>

              {/* MACROS TAPS */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-white/45 p-2 rounded-xl border border-white/60">
                  <p className="text-slate-400 text-[9px] uppercase font-extrabold">Protein</p>
                  <p className="font-bold text-slate-800 mt-0.5">{activeMeal.protein}</p>
                </div>
                <div className="bg-white/45 p-2 rounded-xl border border-white/60">
                  <p className="text-slate-400 text-[9px] uppercase font-extrabold">Carbs</p>
                  <p className="font-bold text-slate-800 mt-0.5">{activeMeal.carbs}</p>
                </div>
                <div className="bg-white/45 p-2 rounded-xl border border-white/60">
                  <p className="text-slate-400 text-[9px] uppercase font-extrabold">Healthy Fats</p>
                  <p className="font-bold text-slate-800 mt-0.5">{activeMeal.fats}</p>
                </div>
              </div>

              {/* INGREDIENTS */}
              <div>
                <h5 className="text-[10.5px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1 mb-2">
                  <ListChecks className="w-3.5 h-3.5 text-orange-500" /> Child-safe Portioned Ingredients
                </h5>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {activeMeal.ingredients.map((ing, idx) => (
                    <li key={idx} className="bg-white/40 px-3.5 py-2 rounded-xl border border-white/65 flex items-center gap-2 text-xs text-slate-755">
                      <span className="w-1.5 h-1.5 bg-orange-400 rounded-full shrink-0" />
                      {ing}
                    </li>
                  ))}
                </ul>
              </div>

              {/* COOKING STEPS */}
              <div>
                <h5 className="text-[10.5px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1 mb-2">
                  <Clock className="w-3.5 h-3.5 text-orange-500" /> Swift Steps & Child Presentation
                </h5>
                <ol className="space-y-2">
                  {activeMeal.instructions.map((step, idx) => (
                    <li key={idx} className="bg-white/20 p-3 rounded-xl border border-white/40 flex gap-2.5 text-xs text-slate-700 leading-relaxed transition">
                      <span className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center text-[10px] text-orange-850 font-extrabold shrink-0 mt-0.5 shadow-inner">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
