import { useState, FormEvent } from "react";
import { UserAccount, MealLog, PremiumSummaryReport, GrowthRecord } from "../types";
import { Plus, Trash, Sparkles, AlertTriangle, FileSpreadsheet, RefreshCw } from "lucide-react";

interface IntakeTrackerProps {
  currentUser: UserAccount | null;
  mealLogs: MealLog[];
  growthLogs: GrowthRecord[];
  onAddMealLog: (log: Omit<MealLog, "id" | "loggedAt">) => void;
  onDeleteMealLog: (id: string) => void;
  onUpgradeRequest: () => void;
}

export default function IntakeTracker({ currentUser, mealLogs, growthLogs, onAddMealLog, onDeleteMealLog, onUpgradeRequest }: IntakeTrackerProps) {
  const [mealType, setMealType] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Breakfast");
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [proteins, setProteins] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fats, setFats] = useState("");

  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split("T")[0]);

  // Premium Report states
  const [aiReport, setAiReport] = useState<PremiumSummaryReport | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const isPremiumUnlocked = currentUser && (currentUser.subscriptionTier === "premium" || currentUser.subscriptionTier === "trial");

  const childName = currentUser?.childProfile?.name || "your child";
  const childAge = currentUser?.childProfile?.age || 3;
  const childGoal = currentUser?.childProfile?.goal || "General Healthy Growth";

  const handleAddMealSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) return;

    onAddMealLog({
      date: dateFilter,
      mealType,
      foodName,
      calories: parseInt(calories) || 120, // default if empty
      proteins: proteins ? `${proteins}g` : "4g",
      carbs: carbs ? `${carbs}g` : "18g",
      fats: fats ? `${fats}g` : "3g"
    });

    setFoodName("");
    setCalories("");
    setProteins("");
    setCarbs("");
    setFats("");
  };

  const generatePremiumAiSummary = async () => {
    if (!isPremiumUnlocked) return;
    setGeneratingReport(true);
    setReportError(null);
    setAiReport(null);

    try {
      const response = await fetch("/api/premium-summary-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childName,
          age: childAge,
          targetGrowthGoal: childGoal,
          growthLogs: growthLogs,
          mealLogs: mealLogs
        })
      });

      if (!response.ok) {
        throw new Error("Failed to compile pediatric summary evaluation.");
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiReport(data);
    } catch (err: any) {
      console.error(err);
      setReportError(err?.message || "Internal Service timeout while computing clinical indexes. Try in a few moments!");
    } finally {
      setGeneratingReport(false);
    }
  };

  // Quick calorie calculator helper totals for filtered date
  const filteredMeals = mealLogs.filter(log => log.date === dateFilter);
  const totalCalories = filteredMeals.reduce((acc, curr) => acc + curr.calories, 0);

  return (
    <div className="glass-container rounded-3xl p-6 shadow-xs mb-6">
      {/* HEADER SECTION */}
      <div className="pb-4 mb-5 border-b border-white/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[9px] bg-orange-100 text-orange-850 border border-orange-200/50 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Daily Diet Tracker & Diaries
          </span>
          <h3 className="font-extrabold text-slate-900 text-xl tracking-tight mt-2.5">
            Digital Intake Tracker & Calorie Analytics
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Log foods eaten to record nutrient density and create automated reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 shrink-0">Log Date:</span>
          <input
            id="intake-date-filter"
            type="date"
            className="text-xs bg-white/60 border border-white/80 rounded-xl px-2.5 py-1.5 font-bold text-slate-800 focus:outline-orange-400 cursor-pointer"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MANUAL INPUT FORM */}
        <div className="lg:col-span-4 bg-white/40 backdrop-blur-xs p-4 rounded-2xl border border-white/60 shadow-xs">
          <h4 className="text-slate-800 text-xs font-bold uppercase tracking-wider mb-3">Add Plate Log Entry</h4>
          
          <form onSubmit={handleAddMealSubmit} className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Meal category</label>
              <div className="grid grid-cols-4 gap-1">
                {(["Breakfast", "Lunch", "Dinner", "Snack"] as const).map((type) => (
                  <button
                    key={type}
                    id={`btn-intake-category-${type}`}
                    type="button"
                    onClick={() => setMealType(type)}
                    className={`text-[9.5px] py-1.5 rounded-lg border transition capitalize font-bold cursor-pointer ${
                      mealType === type
                        ? "bg-orange-500 text-white border-orange-500 shadow-xs"
                        : "bg-white/60 text-slate-600 border-white/70 hover:bg-white/85"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">What did {childName} eat?</label>
              <input
                id="intake-food-name"
                type="text"
                required
                placeholder="e.g. Scrambled eggs or oat pancake"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800 placeholder:text-slate-350"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Calories (kcal)</label>
                <input
                  id="intake-calories"
                  type="number"
                  placeholder="e.g. 150"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Protein (g)</label>
                <input
                  id="intake-protein"
                  type="number"
                  placeholder="e.g. 6"
                  value={proteins}
                  onChange={(e) => setProteins(e.target.value)}
                  className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Carbs (g)</label>
                <input
                  id="intake-carbs"
                  type="number"
                  placeholder="e.g. 21"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Fats (g)</label>
                <input
                  id="intake-fats"
                  type="number"
                  placeholder="e.g. 4"
                  value={fats}
                  onChange={(e) => setFats(e.target.value)}
                  className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                />
              </div>
            </div>

            <button
              id="btn-add-food-log"
              type="submit"
              disabled={!currentUser}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4 shadow-inner" />
              Add To Daily Intake
            </button>
          </form>

          {!currentUser && (
            <p className="text-[10px] text-red-500 font-bold mt-2 text-center">✖ Sign up/Login to log intake</p>
          )}
        </div>

        {/* LOG FILES LIST & PREMIUM REPORTS ENGINE */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white/40 backdrop-blur-xs p-4 rounded-2xl border border-white/60 shadow-xs">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <FileSpreadsheet className="w-3.5 h-3.5 text-orange-400" />
                Logged Plates ({new Date(dateFilter).toLocaleDateString([], { month: "short", day: "numeric" })})
              </h4>
              <span className="text-[10px] font-extrabold text-orange-850 bg-orange-100 border border-orange-200 px-2.5 py-0.5 rounded-full">
                Total: {totalCalories} kcal
              </span>
            </div>

            {filteredMeals.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center font-semibold">No foods registered for this date timeline.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[170px] overflow-y-auto">
                {filteredMeals.map((meal) => (
                  <div key={meal.id} className="bg-white/60 p-3 rounded-xl border border-white/70 flex justify-between items-start gap-2 hover:shadow-xs transition duration-150">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[8.5px] font-extrabold px-1.5 py-0.5 rounded-md uppercase ${
                          meal.mealType === "Breakfast" ? "bg-amber-100 text-amber-800" :
                          meal.mealType === "Lunch" ? "bg-blue-105 text-blue-800" :
                          meal.mealType === "Dinner" ? "bg-indigo-100 text-indigo-805" : "bg-purple-100 text-purple-800"
                        }`}>
                          {meal.mealType}
                        </span>
                        <span className="text-[11px] font-bold text-slate-850 leading-tight truncate max-w-[110px]">{meal.foodName}</span>
                      </div>
                      <div className="flex gap-2 text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-wider">
                        <span>{meal.calories} kcal</span>
                        <span>•</span>
                        <span className="text-slate-500">P:{meal.proteins} C:{meal.carbs} F:{meal.fats}</span>
                      </div>
                    </div>
                    <button
                      id={`btn-meal-delete-${meal.id}`}
                      onClick={() => onDeleteMealLog(meal.id)}
                      className="text-slate-400 hover:text-red-650 p-1 rounded-md hover:bg-white border border-transparent hover:border-white transition cursor-pointer"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PREMIUM TRACKER REPORT GENERATOR */}
          <div className="bg-white/40 backdrop-blur-xs p-4 rounded-2xl border border-white/60 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-[9px] bg-orange-100 text-orange-850 border border-orange-200/50 font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
                  Premium Dashboard Utility
                </span>
                <h4 className="font-extrabold text-slate-850 text-sm mt-1.5">
                  AI-Powered Long-term Progress Report
                </h4>
                <p className="text-[10.5px] text-slate-500 leading-relaxed mt-0.5 font-semibold">
                  Generates professional reports evaluated by analyzing logged meals, age indicators, weight parameters, and BMI indexes over time.
                </p>
              </div>

              <div className="shrink-0">
                {isPremiumUnlocked ? (
                  <button
                    id="btn-gen-premium-report"
                    onClick={generatePremiumAiSummary}
                    disabled={generatingReport || mealLogs.length === 0}
                    className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2 px-4 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {generatingReport ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Compiling...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 shadow-inner" /> Process Report
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    id="btn-report-upgrade-notice"
                    onClick={onUpgradeRequest}
                    className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 px-4.5 rounded-xl transition shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Upgrade to Unlock Report
                  </button>
                )}
              </div>
            </div>

            {mealLogs.length === 0 && isPremiumUnlocked && (
              <p className="text-[10.5px] text-orange-700 font-bold bg-orange-50/50 p-2.5 rounded-xl border border-orange-100/60 leading-normal">
                ⚠️ Please register at least one food or plate log entry inside the system before compiling your automated process report.
              </p>
            )}

            {reportError && (
              <div className="bg-red-50 text-red-800 text-xs p-3.5 rounded-xl border border-red-150 mb-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-650" />
                <p className="font-bold">{reportError}</p>
              </div>
            )}

            {/* PREPARED REPORT DISPLAY */}
            {aiReport && (
              <div className="bg-white/75 backdrop-blur-xs border text-xs text-slate-700 border-white/80 rounded-2xl p-5 shadow-xs space-y-4 max-h-[380px] overflow-y-auto animate-fade-in">
                <div className="border-b border-slate-100 pb-3 text-center">
                  <span className="text-[9px] text-orange-850 bg-orange-100 border border-orange-200/50 px-2 py-0.5 rounded uppercase font-extrabold">
                    ChildBowl Automated Diagnostics Cert
                  </span>
                  <h5 className="font-extrabold text-slate-850 text-base mt-2">Nutritional & Progression Study</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5">Subject: {childName} ({childAge} Years Old) • Goal: {childGoal}</p>
                </div>

                {/* PHYSICAL CRITIQUE */}
                <div>
                  <h6 className="font-bold text-slate-850 uppercase text-[10px] tracking-wider text-orange-600">1. Physical Growth Trajectory Critique</h6>
                  <p className="text-slate-700 leading-relaxed mt-1 font-medium">{aiReport.growthAnalysis}</p>
                </div>

                {/* INTAKE ANALYSIS VIBE */}
                <div>
                  <h6 className="font-bold text-slate-850 uppercase text-[10px] tracking-wider text-orange-600">2. Variety Index & Dietary Variety Evaluation</h6>
                  <p className="text-slate-700 leading-relaxed mt-1 font-medium">{aiReport.intakeVibeCheck}</p>
                </div>

                {/* RECOMMENDATIONS LIST */}
                <div>
                  <h6 className="font-bold text-slate-850 uppercase text-[10px] tracking-wider text-orange-600">3. Actionable Pediatric Focus Suggestions</h6>
                  <ul className="mt-1.5 space-y-1.5 font-medium">
                    {aiReport.practicalTips.map((tip, idx) => (
                      <li key={idx} className="flex gap-2 text-[11px] text-slate-655 leading-relaxed">
                        <span className="text-orange-500 font-extrabold shrink-0">✓</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* parenting support gold crown */}
                <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-150/40 flex gap-4 items-center mt-2.5">
                  <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center font-bold shrink-0 text-xl border border-orange-200/50 shadow-inner">
                    💝
                  </div>
                  <div>
                    <h6 className="font-bold text-orange-900 text-xs flex items-center gap-1">
                      👑 {aiReport.growthAwardCertificate.awardTitle}
                    </h6>
                    <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed italic font-medium">
                      "{aiReport.growthAwardCertificate.certMessage}"
                    </p>
                    <span className="text-[9px] font-extrabold text-orange-800 bg-orange-100 px-2.5 py-0.5 rounded-full uppercase mt-2.5 inline-block border border-orange-200/40">
                      Badge: {aiReport.growthAwardCertificate.cuteNutritionalBadge}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
