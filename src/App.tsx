import { useState, useEffect } from "react";
import { UserAccount, ChildProfile, SubscriptionTier, GrowthRecord, MealLog } from "./types";
import AuthPanel from "./components/AuthPanel";
import SubscriptionView from "./components/SubscriptionView";
import MealPlanner from "./components/MealPlanner";
import AlternativeEngine from "./components/AlternativeEngine";
import GrowthTrack from "./components/GrowthTrack";
import IntakeTracker from "./components/IntakeTracker";
import EducationalTips from "./components/EducationalTips";
import Forum from "./components/Forum";
import { Coffee, TrendingUp, Users, Heart, Shield, BookOpen, Sparkles, Award, Lock, HelpCircle } from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  
  // Navigation tabs
  const [activeTab, setActiveTab2] = useState<"diet" | "growth" | "community">("diet");
  
  // Dynamic datasets synced per user email
  const [growthLogs, setGrowthLogs] = useState<GrowthRecord[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);

  // Toggle states
  const [showSubscription, setShowSubscription] = useState(false);

  // Sync data dynamically on login status changes
  useEffect(() => {
    // Try to recover current active session
    const savedUserJson = localStorage.getItem("childbowl_current_user");
    if (savedUserJson) {
      try {
        const u: UserAccount = JSON.parse(savedUserJson);
        setCurrentUser(u);
        syncUserData(u.email);
      } catch (e) {
        console.error("Error loaded active session:", e);
      }
    }
  }, []);

  const syncUserData = (email: string) => {
    const growthKey = `childbowl_growth_${email}`;
    const mealKey = `childbowl_meals_${email}`;

    let savedGrowth = localStorage.getItem(growthKey);
    let savedMeals = localStorage.getItem(mealKey);

    // Initial pre-populated data for Demo Premium Parent account to show interactive graphs instantly
    if (email === "parent.demo@childbowl.com") {
      if (!savedGrowth) {
        const initialGrowth: GrowthRecord[] = [
          { id: "g-1", date: "2026-02-15", weight: 12.8, height: 90.0, bmi: 15.8, notes: "Steady post-teething weight restoration" },
          { id: "g-2", date: "2026-03-20", weight: 13.2, height: 91.5, bmi: 15.8, notes: "Height spike" },
          { id: "g-3", date: "2026-05-01", weight: 13.9, height: 93.0, bmi: 16.1, notes: "Enjoys oat pan-cooking routines" },
          { id: "g-4", date: "2026-06-01", weight: 14.5, height: 94.2, bmi: 16.3, notes: "Solid balanced development" }
        ];
        localStorage.setItem(growthKey, JSON.stringify(initialGrowth));
        savedGrowth = JSON.stringify(initialGrowth);
      }
      if (!savedMeals) {
        const initialMeals: MealLog[] = [
          { id: "m-1", date: new Date().toISOString().split("T")[0], mealType: "Breakfast", foodName: "Spinach & banana oat pancakes with honey drizzle", calories: 180, proteins: "5g", carbs: "24g", fats: "4g", loggedAt: new Date().toISOString() },
          { id: "m-2", date: new Date().toISOString().split("T")[0], mealType: "Lunch", foodName: "Pan-fried salmon flakes over warm brown jasmine rice", calories: 240, proteins: "14g", carbs: "21g", fats: "7g", loggedAt: new Date().toISOString() },
          { id: "m-3", date: new Date().toISOString().split("T")[0], mealType: "Snack", foodName: "Soft avocado cubics & raw strawberry segments", calories: 120, proteins: "2g", carbs: "12g", fats: "5g", loggedAt: new Date().toISOString() }
        ];
        localStorage.setItem(mealKey, JSON.stringify(initialMeals));
        savedMeals = JSON.stringify(initialMeals);
      }
    }

    setGrowthLogs(savedGrowth ? JSON.parse(savedGrowth) : []);
    setMealLogs(savedMeals ? JSON.parse(savedMeals) : []);
  };

  // Auth Operations
  const handleLogin = (email: string, tier: SubscriptionTier, profile: ChildProfile | null) => {
    const user: UserAccount = {
      email,
      childProfile: profile,
      subscriptionTier: tier
    };
    localStorage.setItem("childbowl_current_user", JSON.stringify(user));
    setCurrentUser(user);
    syncUserData(email);
  };

  const handleLogout = () => {
    localStorage.removeItem("childbowl_current_user");
    setCurrentUser(null);
    setGrowthLogs([]);
    setMealLogs([]);
    setShowSubscription(false);
  };

  const handleUpdateProfile = (updatedProfile: ChildProfile) => {
    if (!currentUser) return;
    const updated: UserAccount = {
      ...currentUser,
      childProfile: updatedProfile
    };
    localStorage.setItem("childbowl_current_user", JSON.stringify(updated));
    setCurrentUser(updated);
  };

  const handleUpdateSubscription = (tier: SubscriptionTier) => {
    if (!currentUser) return;
    const updated: UserAccount = {
      ...currentUser,
      subscriptionTier: tier
    };
    localStorage.setItem("childbowl_current_user", JSON.stringify(updated));
    setCurrentUser(updated);
  };

  // Log Operations (Growth milestones)
  const handleAddGrowthLog = (newLog: Omit<GrowthRecord, "id" | "bmi">) => {
    if (!currentUser) return;
    const heightInMeters = newLog.height / 100;
    const bmiVal = parseFloat((newLog.weight / (heightInMeters * heightInMeters)).toFixed(1));

    const completeLog: GrowthRecord = {
      ...newLog,
      id: `growth-${Date.now()}`,
      bmi: bmiVal
    };

    const updatedLogs = [completeLog, ...growthLogs];
    setGrowthLogs(updatedLogs);

    const growthKey = `childbowl_growth_${currentUser.email}`;
    localStorage.setItem(growthKey, JSON.stringify(updatedLogs));
  };

  const handleDeleteGrowthLog = (id: string) => {
    if (!currentUser) return;
    const updatedLogs = growthLogs.filter(log => log.id !== id);
    setGrowthLogs(updatedLogs);

    const growthKey = `childbowl_growth_${currentUser.email}`;
    localStorage.setItem(growthKey, JSON.stringify(updatedLogs));
  };

  // Log Operations (Diet items)
  const handleAddMealLog = (newMeal: Omit<MealLog, "id" | "loggedAt">) => {
    if (!currentUser) return;

    const completeMeal: MealLog = {
      ...newMeal,
      id: `meal-${Date.now()}`,
      loggedAt: new Date().toISOString()
    };

    const updatedMeals = [completeMeal, ...mealLogs];
    setMealLogs(updatedMeals);

    const mealKey = `childbowl_meals_${currentUser.email}`;
    localStorage.setItem(mealKey, JSON.stringify(updatedMeals));
  };

  const handleDeleteMealLog = (id: string) => {
    if (!currentUser) return;
    const updatedMeals = mealLogs.filter(log => log.id !== id);
    setMealLogs(updatedMeals);

    const mealKey = `childbowl_meals_${currentUser.email}`;
    localStorage.setItem(mealKey, JSON.stringify(updatedMeals));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF5F0] via-[#F0F7FF] to-[#F2FFF5] font-sans text-slate-800 antialiased pb-12">
      {/* BRAND BANNER HEADER */}
      <header className="bg-white/40 backdrop-blur-xl border-b border-white/60 shadow-xs sticky top-0 z-55">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* Visual Logo container matching orange bowl smiley face visual theme */}
            <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-500 border border-orange-200/50 shadow-xs font-black text-lg select-none">
              🥣
            </div>
            <div>
              <div className="flex items-baseline gap-0.5">
                <h1 className="font-extrabold text-slate-900 text-lg tracking-tight select-none leading-none">ChildBowl</h1>
                <span className="text-orange-500 font-extrabold text-lg leading-none">.</span>
              </div>
              <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest leading-none mt-1">Healthy Toddler Habits</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser && (
              <button
                id="btn-nav-subscription"
                onClick={() => setShowSubscription(!showSubscription)}
                className={`text-xs font-bold py-1.5 px-3 rounded-xl transition flex items-center gap-1 shrink-0 cursor-pointer ${
                  showSubscription 
                    ? "bg-orange-100 text-orange-850 border border-orange-300" 
                    : "bg-white/60 hover:bg-white/80 border border-white/75 text-slate-700"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-orange-600 fill-orange-500/50" />
                Plan: <span className="underline capitalize">{currentUser.subscriptionTier}</span>
              </button>
            )}
            
            <a
              href="https://console.firebase.google.com"
              target="_blank"
              rel="noopener referrer"
              className="hidden sm:flex items-center gap-1 text-[10.5px] font-bold text-slate-400 bg-white/45 hover:bg-white/70 border border-white/60 px-3 py-1.5 rounded-xl transition"
            >
              <Shield className="w-3.5 h-3.5" />
              GCP Status
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6">
        {/* Profile Creation and Multi-User Authorization Portal */}
        <AuthPanel
          currentUser={currentUser}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onUpdateProfile={handleUpdateProfile}
        />

        {/* SUBSCRIPTION PANEL DISPLAY */}
        {(showSubscription || (currentUser && currentUser.subscriptionTier === "free" && activeTab === "growth")) && (
          <div className="mb-6 border-b pb-6 border-dashed border-white/50 animate-fade-in">
            <SubscriptionView
              currentUser={currentUser}
              onUpdateSubscription={handleUpdateSubscription}
            />
            {showSubscription && (
              <div className="flex justify-end pr-1 mt-2">
                <button
                  id="btn-close-sub"
                  onClick={() => setShowSubscription(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Dismiss package menu
                </button>
              </div>
            )}
          </div>
        )}

        {/* DETAILED CATEGORY SELECTION TABS */}
        <nav className="grid grid-cols-3 gap-1.5 bg-white/30 backdrop-blur-md border border-white/50 p-1.5 rounded-2xl mb-6 select-none font-bold text-slate-600 shadow-xs">
          <button
            id="nav-tab-diet"
            onClick={() => { setActiveTab2("diet"); setShowSubscription(false); }}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 rounded-xl transition-all duration-255 cursor-pointer ${
              activeTab === "diet"
                ? "bg-white/80 text-orange-600 border border-white/80 shadow-xs"
                : "hover:bg-white/40 hover:text-slate-900"
            }`}
          >
            <Coffee className="w-4 h-4 shrink-0" />
            <span className="text-xs">Meal Suggestions</span>
          </button>
          
          <button
            id="nav-tab-growth"
            onClick={() => { setActiveTab2("growth"); }}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 rounded-xl transition-all duration-255 cursor-pointer ${
              activeTab === "growth"
                ? "bg-white/80 text-orange-600 border border-white/80 shadow-xs"
                : "hover:bg-white/40 hover:text-slate-900"
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span className="text-xs">Growth & Intake</span>
          </button>

          <button
            id="nav-tab-community"
            onClick={() => { setActiveTab2("community"); setShowSubscription(false); }}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-3 rounded-xl transition-all duration-255 cursor-pointer ${
              activeTab === "community"
                ? "bg-white/80 text-orange-600 border border-white/80 shadow-xs"
                : "hover:bg-white/40 hover:text-slate-900"
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="text-xs">Parents Forum</span>
          </button>
        </nav>

        {/* ACTIVE NAVIGATION WINDOWS */}
        <section id="viewport-container" className="transition-all duration-300">
          
          {/* TAB 1: MEAL RECIPE PLANNER */}
          {activeTab === "diet" && (
            <div className="space-y-6">
              <MealPlanner currentUser={currentUser} />
              <AlternativeEngine currentUser={currentUser} />
            </div>
          )}

          {/* TAB 2: CHILD GROWTH TRACKER */}
          {activeTab === "growth" && (
            <div className="space-y-6">
              <GrowthTrack
                currentUser={currentUser}
                growthLogs={growthLogs}
                onAddLog={handleAddGrowthLog}
                onDeleteLog={handleDeleteGrowthLog}
                onUpgradeRequest={() => setShowSubscription(true)}
              />
              <IntakeTracker
                currentUser={currentUser}
                mealLogs={mealLogs}
                growthLogs={growthLogs}
                onAddMealLog={handleAddMealLog}
                onDeleteMealLog={handleDeleteMealLog}
                onUpgradeRequest={() => setShowSubscription(true)}
              />
              {/* Simple educational knowledge cards */}
              <EducationalTips />
            </div>
          )}

          {/* TAB 3: MUTUAL COMMUNITY ADVISORY */}
          {activeTab === "community" && (
            <div>
              <Forum currentUser={currentUser} />
            </div>
          )}

        </section>
      </main>

      {/* FOOTER */}
      <footer className="max-w-4xl mx-auto px-4 border-t border-white/40 mt-12 pt-6 text-center select-none">
        <div className="flex justify-center items-center gap-1.5 text-slate-400 text-xs font-semibold uppercase tracking-widest">
          <span>ChildBowl Sandbox Platform</span>
          <span>•</span>
          <span>© 100% Vetted AI Pediatric Nutrition MVP</span>
        </div>
        <p className="text-[10px] text-slate-400 mt-1.5 max-w-md mx-auto leading-relaxed">
          Notices: This is a demonstration health simulator. Information generated should supplement and replace any missing gaps with official consultation advice with registered pediatric practitioners.
        </p>
      </footer>
    </div>
  );
}
