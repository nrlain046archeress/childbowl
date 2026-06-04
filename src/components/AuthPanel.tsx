import React, { useState } from "react";
import { UserAccount, ChildProfile, SubscriptionTier } from "../types";
import { LogIn, UserPlus, LogOut, Baby, Settings, Sparkles, ShieldCheck } from "lucide-react";

interface AuthPanelProps {
  currentUser: UserAccount | null;
  onLogin: (email: string, tier: SubscriptionTier, profile: ChildProfile | null) => void;
  onLogout: () => void;
  onUpdateProfile: (profile: ChildProfile) => void;
}

export default function AuthPanel({ currentUser, onLogin, onLogout, onUpdateProfile }: AuthPanelProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState<SubscriptionTier>("free");
  
  // Profile settings state (for signup/updating)
  const [childName, setChildName] = useState("");
  const [age, setAge] = useState<number>(3);
  const [gender, setGender] = useState<"boy" | "girl" | "other">("boy");
  const [preferences, setPreferences] = useState("");
  const [allergies, setAllergies] = useState("");
  const [goal, setGoal] = useState("Balanced Growth");

  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    const profile: ChildProfile = {
      name: childName || "My Toddler",
      age: Number(age) || 3,
      gender,
      preferences: preferences || "No specific preferences",
      allergies: allergies || "None",
      goal: goal || "Balanced Growth"
    };

    onLogin(email, tier, profile);
    setIsSignUp(false);
    resetForm();
  };

  const startEditProfile = () => {
    if (currentUser && currentUser.childProfile) {
      setChildName(currentUser.childProfile.name);
      setAge(currentUser.childProfile.age);
      setGender(currentUser.childProfile.gender);
      setPreferences(currentUser.childProfile.preferences);
      setAllergies(currentUser.childProfile.allergies);
      setGoal(currentUser.childProfile.goal);
    }
    setIsEditingProfile(true);
  };

  const handleUpdateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: ChildProfile = {
      name: childName || "My Child",
      age: Number(age) || 3,
      gender,
      preferences: preferences || "No specific preferences",
      allergies: allergies || "None",
      goal: goal || "Balanced Growth"
    };
    onUpdateProfile(updated);
    setIsEditingProfile(false);
  };

  const handleQuickLogin = (demoType: "premium" | "free") => {
    if (demoType === "premium") {
      onLogin("parent.demo@childbowl.com", "premium", {
        name: "Lina",
        age: 3,
        gender: "girl",
        preferences: "Likes sweet potatoes, oat porridge, salmon flakes, and avocado. Dislikes pureed green beans.",
        allergies: "Slight dairy aversion",
        goal: "Sensory integration & Picky Eating relief"
      });
    } else {
      onLogin("parent.free@childbowl.com", "free", {
        name: "Noah",
        age: 5,
        gender: "boy",
        preferences: "Likes crispy banana slices and chicken nuggets. Despises broccoli and cooked spinach.",
        allergies: "None",
        goal: "Overcomming picky chicken-only diet"
      });
    }
  };

  const resetForm = () => {
    setEmail("");
    setChildName("");
    setAge(3);
    setPreferences("");
    setAllergies("");
    setGoal("Balanced Growth");
  };

  return (
    <div className="glass-container rounded-3xl p-6 shadow-sm mb-6 transition-all duration-300">
      {currentUser ? (
        <div>
          {/* LOGGED IN USER VIEW */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/50 pb-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 font-bold shrink-0 shadow-inner">
                <Baby className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-lg">
                    {currentUser.childProfile?.name}'s Platform
                  </h3>
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
                    currentUser.subscriptionTier === "premium" 
                      ? "bg-amber-100 text-amber-805 border-amber-300" 
                      : currentUser.subscriptionTier === "trial"
                      ? "bg-purple-100 text-purple-800 border-purple-200 animate-pulse"
                      : "bg-slate-100 text-slate-700 border-slate-205"
                  }`}>
                    {currentUser.subscriptionTier.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-500">Parent access: {currentUser.email}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                id="btn-edit-profile"
                onClick={() => (isEditingProfile ? setIsEditingProfile(false) : startEditProfile())}
                className="flex items-center gap-1 px-3.5 py-1.5 text-xs text-slate-700 bg-white/60 hover:bg-white/80 border border-white/80 rounded-xl transition font-semibold cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-slate-500" />
                {isEditingProfile ? "View Profile" : "Edit Profile"}
              </button>
              <button
                id="btn-logout"
                onClick={onLogout}
                className="flex items-center gap-1 px-3.5 py-1.5 text-xs text-red-650 bg-red-100/60 hover:bg-red-100 border border-red-200/50 rounded-xl transition font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          </div>

          {/* EDIT PROFILE OR CHILD SPECS OVERVIEW */}
          {isEditingProfile ? (
            <form onSubmit={handleUpdateProfileSubmit} className="space-y-4 pt-2">
              <div className="bg-orange-50/40 p-5 rounded-2xl border border-orange-100/40">
                <h4 className="text-sm font-bold text-orange-850 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-orange-600" />
                  Customize Nutrition Core Specs
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Child's Name</label>
                    <input
                      id="update-child-name"
                      type="text"
                      className="w-full text-sm glass-input rounded-xl px-3 py-2 text-slate-800"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Age (Years)</label>
                    <input
                      id="update-child-age"
                      type="number"
                      min={1}
                      max={18}
                      className="w-full text-sm glass-input rounded-xl px-3 py-2 text-slate-800"
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Gender</label>
                    <div className="flex gap-2">
                      {(["boy", "girl", "other"] as const).map((g) => (
                        <button
                          key={g}
                          id={`update-gender-${g}`}
                          type="button"
                          onClick={() => setGender(g)}
                          className={`flex-1 text-xs py-2 px-1 rounded-xl capitalize font-bold border transition duration-200 cursor-pointer ${
                            gender === g 
                              ? "bg-orange-500 text-white border-orange-500 shadow-xs" 
                              : "bg-white/60 text-slate-600 border-white/80 hover:bg-white/85"
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Preferences & Favourite Ingredients</label>
                    <input
                      id="update-child-pref"
                      type="text"
                      placeholder="e.g. loves mashed squash, strawberries, pasta"
                      className="w-full text-sm glass-input rounded-xl px-3 py-2 text-slate-800"
                      value={preferences}
                      onChange={(e) => setPreferences(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Allergies & Foods to Restrict</label>
                    <input
                      id="update-child-allergy"
                      type="text"
                      placeholder="e.g. peanuts, dairy aversion, none"
                      className="w-full text-sm glass-input rounded-xl px-3 py-2 text-slate-800"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Nutrition & Development Target Goal</label>
                    <select
                      id="update-child-goal"
                      className="w-full text-sm glass-input rounded-xl px-3 py-2 text-slate-800"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                    >
                      <option value="Balanced Development">Balanced Healthy Development</option>
                      <option value="Healthy Weight Gain">Encourage Healthy Weight Gain</option>
                      <option value="Surmount Picky Eater Hurdles">Surmount Picky Eater Hurdles</option>
                      <option value="Transition to Solid Foods">Transitioning to Solid Foods</option>
                      <option value="Iron & Vitamin Boosting">Boost Iron & Nutrient Variety</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 justify-end">
                  <button
                    id="btn-cancel-edit"
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2 border border-white/85 rounded-xl text-xs text-slate-600 font-semibold bg-white/40 hover:bg-white/70 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-save-edit"
                    type="submit"
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/30 backdrop-blur-md border border-white/60 p-4 rounded-2xl text-xs shadow-xs">
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Age group</p>
                <p className="text-slate-800 font-bold mt-0.5">{currentUser.childProfile?.age} years old ({currentUser.childProfile?.gender})</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Development Goal</p>
                <p className="text-orange-650 font-bold truncate mt-0.5">{currentUser.childProfile?.goal}</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Favorite Ingredients</p>
                <p className="text-slate-800 font-bold truncate mt-0.5">{currentUser.childProfile?.preferences || "None listed"}</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Restricted / Allergies</p>
                <p className="text-red-750 font-bold truncate mt-0.5">{currentUser.childProfile?.allergies || "None"}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* LOGGED OUT AUTH SELECTION */
        <div>
          <div className="text-center max-w-md mx-auto mb-6">
            <span className="px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-bold tracking-wide uppercase border border-orange-100">
              Parent Platform Ingress
            </span>
            <h3 className="font-extrabold text-slate-900 text-2xl mt-3 tracking-tight leading-tighter">
              Create your child's nutrition sanctuary
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-medium">
              Store pediatric food logs, track real-time physical development, and ask AI for age-safe meal recommendations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* DEMO ACCOUNTS QUICK PASS */}
            <div className="bg-white/45 p-5 rounded-2xl border border-white/80 shadow-xs">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-orange-500" />
                Skip Registration & test with Demo data
              </h4>
              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                We've prepared two sample parent configurations complete with growth milestones and meal history so you can review charts and automated premium reports immediately:
              </p>
              
              <div className="space-y-3">
                <button
                  id="btn-login-demo-premium"
                  onClick={() => handleQuickLogin("premium")}
                  className="w-full text-left bg-white/60 p-3.5 rounded-xl border border-orange-200/60 hover:border-orange-300 hover:bg-orange-50/20 transition duration-200 group flex justify-between items-center cursor-pointer"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-extrabold text-slate-850 group-hover:text-orange-700">Lina (Age 3) • Premium Account</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">Preloaded BMI timelines, dairy aversion, 4 logged history records.</p>
                  </div>
                  <span className="text-[9px] font-extrabold text-orange-700 bg-orange-100 px-2.5 py-0.5 rounded-full uppercase shrink-0 border border-orange-200/55">Premium</span>
                </button>

                <button
                  id="btn-login-demo-free"
                  onClick={() => handleQuickLogin("free")}
                  className="w-full text-left bg-white/60 p-3.5 rounded-xl border border-slate-200/65 hover:border-orange-350 hover:bg-orange-50/10 transition duration-200 group flex justify-between items-center cursor-pointer"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-extrabold text-slate-850 group-hover:text-orange-600">Noah (Age 5) • Free Account</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">No logged data, pureed restrictions. Premium trial upgradeable in 1 click.</p>
                  </div>
                  <span className="text-[9px] font-extrabold text-slate-550 bg-slate-100 px-2.5 py-0.5 rounded-full uppercase shrink-0 border border-slate-205">Free</span>
                </button>
              </div>
            </div>

            {/* MANUAL CREATION OR CREDENTIAL SIGN UP */}
            <div className="bg-white/45 p-5 rounded-2xl border border-white/80 shadow-xs">
              <div className="flex border-b border-slate-100 pb-3 mb-4">
                <button
                  id="tab-sign-up"
                  onClick={() => setIsSignUp(true)}
                  className={`flex-1 pb-1.5 text-center text-xs font-bold transition-all border-b-2 cursor-pointer ${
                    isSignUp ? "border-orange-500 text-orange-650" : "border-transparent text-slate-400"
                  }`}
                >
                  <span className="flex items-center justify-center gap-1">
                    <UserPlus className="w-3.5 h-3.5" /> Sign Up / Bio
                  </span>
                </button>
                <button
                  id="tab-sign-in"
                  onClick={() => setIsSignUp(false)}
                  className={`flex-1 pb-1.5 text-center text-xs font-bold transition-all border-b-2 cursor-pointer ${
                    !isSignUp ? "border-orange-500 text-orange-650" : "border-transparent text-slate-400"
                  }`}
                >
                  <span className="flex items-center justify-center gap-1">
                    <LogIn className="w-3.5 h-3.5" /> Quick Sign In
                  </span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 mb-1">Parent Email Address</label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    placeholder="parent@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs glass-input rounded-xl px-3 py-2 text-slate-800"
                  />
                </div>

                {isSignUp && (
                  <div className="space-y-3 pt-2.5 border-t border-dashed border-white/70 mt-2">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Child Bio & Health Specifications</h5>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Child's Name</label>
                        <input
                          id="auth-child-name"
                          type="text"
                          required={isSignUp}
                          value={childName}
                          onChange={(e) => setChildName(e.target.value)}
                          placeholder="Name"
                          className="w-full text-xs glass-input rounded-xl px-3 py-1.5 text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Age (Years)</label>
                        <input
                          id="auth-child-age"
                          type="number"
                          min={1}
                          max={18}
                          required={isSignUp}
                          value={age}
                          onChange={(e) => setAge(Number(e.target.value))}
                          placeholder="e.g. 4"
                          className="w-full text-xs glass-input rounded-xl px-3 py-1.5 text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Gender</label>
                        <div className="flex gap-1">
                          {(["boy", "girl", "other"] as const).map((g) => (
                            <button
                              key={g}
                              id={`auth-gender-${g}`}
                              type="button"
                              onClick={() => setGender(g)}
                              className={`flex-1 text-[10px] py-1.5 px-0.5 rounded-lg capitalize border transition font-bold cursor-pointer ${
                                gender === g
                                  ? "bg-orange-500 text-white border-orange-500"
                                  : "bg-white/60 text-slate-500 border-white/80 hover:bg-white/90"
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Target Tier</label>
                        <select
                          id="auth-tier-select"
                          value={tier}
                          onChange={(e) => setTier(e.target.value as SubscriptionTier)}
                          className="w-full text-xs glass-input rounded-xl px-2 py-1.5 text-slate-850"
                        >
                          <option value="free">Free Tier</option>
                          <option value="trial">Free Premium Trial</option>
                          <option value="premium">Premium Status</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Preferences / Foods they enjoy</label>
                      <input
                        id="auth-child-pref"
                        type="text"
                        placeholder="sweet potato, oats, banana"
                        value={preferences}
                        onChange={(e) => setPreferences(e.target.value)}
                        className="w-full text-xs glass-input rounded-xl px-3 py-1.5 text-slate-800"
                      />
                    </div>
                  </div>
                )}

                <button
                  id="btn-auth-submit"
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 mt-3 cursor-pointer"
                >
                  {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                  {isSignUp ? "Create & Authenticate Account" : "Access Platform"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
