import { useState, FormEvent } from "react";
import { UserAccount, PickyEaterSolution } from "../types";
import { Sparkles, HelpingHand, Eye, RotateCcw, AlertTriangle, HelpCircle, Utensils, HeartHandshake } from "lucide-react";

interface AlternativeEngineProps {
  currentUser: UserAccount | null;
}

export default function AlternativeEngine({ currentUser }: AlternativeEngineProps) {
  const [refusedFood, setRefusedFood] = useState("");
  const [solution, setSolution] = useState<PickyEaterSolution | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleFetchAlternatives = async (e: FormEvent) => {
    e.preventDefault();
    if (!refusedFood.trim()) return;
    setLoading(true);
    setErrorText(null);

    const childAge = currentUser?.childProfile?.age || 3;
    const preferences = currentUser?.childProfile?.preferences || "None specifically";

    try {
      const response = await fetch("/api/refuse-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: childAge,
          refusedFood: refusedFood,
          preferences: preferences
        })
      });

      if (!response.ok) {
        throw new Error("Failed to formulate picky eating strategies.");
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setSolution(data);
    } catch (err: any) {
      console.error(err);
      setErrorText(err?.message || "Temporarily unable to evaluate. Please try again soon!");
    } finally {
      setLoading(false);
    }
  };

  const clearSolution = () => {
    setSolution(null);
    setRefusedFood("");
    setErrorText(null);
  };

  return (
    <div className="glass-container rounded-3xl p-6 shadow-xs mb-6 transition-all duration-300">
      <div className="mb-4">
        <span className="text-[9px] bg-orange-100 text-orange-850 border border-orange-200/50 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Picky Eater Suggestion Engine
        </span>
        <h3 className="font-extrabold text-slate-900 text-xl tracking-tight mt-2.5">
          Defeat Plate Refusals & Dinner Battles
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Is your child refusing broccoli, fish, or chicken? Enter the food below, and we'll translate it into sensory-safe substitutions with fun games.
        </p>
      </div>

      <form onSubmit={handleFetchAlternatives} className="flex gap-2">
        <input
          id="inp-refused-food"
          type="text"
          required
          disabled={loading}
          placeholder="e.g. Cooked Broccoli, Fish pieces, Eggs"
          value={refusedFood}
          onChange={(e) => setRefusedFood(e.target.value)}
          className="flex-1 text-xs glass-input rounded-xl px-3 py-2.5 text-slate-800 placeholder:text-slate-350"
        />
        <button
          id="btn-refuse-submit"
          type="submit"
          disabled={loading || !currentUser}
          className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Get Hacks"}
        </button>
      </form>

      {!currentUser && (
        <p className="text-[11px] text-red-500 font-bold mt-2">
          ✖ Please sign-in above first to query the picky eater engine.
        </p>
      )}

      {errorText && (
        <div className="mt-4 bg-red-50 text-red-800 text-xs p-4 rounded-2xl border border-red-100 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-650" />
          <p className="font-bold">{errorText}</p>
        </div>
      )}

      {loading && (
        <div className="mt-6 py-10 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-4" />
          <h4 className="font-bold text-slate-700 text-xs">Cracking sensory profiles for "{refusedFood}"</h4>
          <p className="text-[11px] text-slate-400 mt-1.5 max-w-xs leading-relaxed">
            Reviewing tactile aversion triggers, color associations, and formulating nutrient-matched, child-friendly substitutions...
          </p>
        </div>
      )}

      {!loading && solution && (
        <div className="mt-6 space-y-5 border-t border-dashed border-white/60 pt-5 animate-fade-in">
          {/* REFUSAL DIAGNOSIS */}
          <div className="bg-orange-50/50 border border-orange-200/50 rounded-2xl p-4">
            <h4 className="text-slate-850 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-orange-600" />
              Sensory Refusal Diagnosis
            </h4>
            <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{solution.diagnosis}</p>
          </div>

          {/* HIGHLY NUTRICIOUS SUBSTITUTIONS */}
          <div>
            <h4 className="text-[10.5px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-3">
              <Utensils className="w-3.5 h-3.5 text-orange-500" />
              Nutritional Substitution Alternatives
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {solution.alternatives.map((alt, idx) => (
                <div key={idx} className="bg-white/40 backdrop-blur-xs rounded-2xl p-4 border border-white/60 flex flex-col justify-between shadow-xs">
                  <div>
                    <span className="text-[9px] font-extrabold text-white bg-orange-500 px-2.5 py-0.5 rounded-full uppercase">
                      Option {idx + 1}
                    </span>
                    <h5 className="font-extrabold text-slate-850 text-sm mt-3">{alt.name}</h5>
                    <p className="text-[11px] text-slate-500 italic mt-1 leading-normal">{alt.whyItWorks}</p>
                    <p className="text-xs text-slate-700 mt-2.5 bg-white/50 p-2.5 rounded-xl border border-white/60 leading-normal">
                      <strong className="text-[9px] text-slate-450 uppercase block font-bold mb-0.5">How to serve:</strong>
                      {alt.quickRecipeIngredients}
                    </p>
                  </div>
                  <div className="mt-3.5 pt-2 border-t border-slate-200/35 text-[10px] text-orange-850 font-bold">
                    Portion tip: {alt.portionRecommendation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SENSORY HACKS / PLAY TECHNIQUES */}
          <div className="bg-white/30 border border-white/60 rounded-2xl p-4">
            <h4 className="text-slate-850 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-orange-505" />
              Interactive Sensory "Plate Hacking" Games
            </h4>
            <ul className="mt-3 space-y-2">
              {solution.sensoryGameHacks.map((hack, idx) => (
                <li key={idx} className="flex gap-2.5 text-xs text-slate-700 leading-relaxed">
                  <span className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center text-[10px] text-orange-850 font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{hack}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-end pt-1">
            <button
              id="btn-refuse-clear"
              onClick={clearSolution}
              className="flex items-center gap-1 px-4 py-1.5 text-xs text-slate-600 bg-white/60 hover:bg-white/80 border border-white/80 rounded-xl transition font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" /> Reset Suggester
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
