export type SubscriptionTier = "free" | "trial" | "premium";

export interface ChildProfile {
  name: string;
  age: number; // in years
  gender: "boy" | "girl" | "other";
  preferences: string; // e.g. Loves pasta, veggies, sweet fruits
  allergies: string; // e.g. peanuts, dairy
  goal: string; // e.g. Weight gain, balanced growth, picky eater fix
}

export interface UserAccount {
  email: string;
  childProfile: ChildProfile | null;
  subscriptionTier: SubscriptionTier;
  trialStartDate?: string; // ISO date string if trial is active
}

export interface GrowthRecord {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number; // in kg
  height: number; // in cm
  bmi: number; // calculated
  notes?: string;
}

export interface MealLog {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  foodName: string;
  calories: number;
  proteins: string; // e.g., "12g"
  carbs: string;
  fats: string;
  loggedAt: string;
}

export interface MealRecommendation {
  title: string;
  calories: number;
  protein: string;
  carbs: string;
  fats: string;
  ingredients: string[];
  instructions: string[];
  description: string;
}

export interface FullMealPlan {
  breakfast: MealRecommendation;
  lunch: MealRecommendation;
  dinner: MealRecommendation;
  snack: MealRecommendation;
  portionGuidanceSummary: string;
}

export interface PickyAlternativeFood {
  name: string;
  whyItWorks: string;
  quickRecipeIngredients: string;
  portionRecommendation: string;
}

export interface PickyEaterSolution {
  diagnosis: string;
  alternatives: PickyAlternativeFood[];
  sensoryGameHacks: string[];
}

export interface PremiumSummaryReport {
  growthAnalysis: string;
  intakeVibeCheck: string;
  practicalTips: string[];
  growthAwardCertificate: {
    awardTitle: string;
    certMessage: string;
    cuteNutritionalBadge: string;
  };
}

export interface ForumPost {
  id: string;
  authorName: string;
  authorBadge: string;
  role: string;
  timeAgo: string;
  title: string;
  content: string;
  likes: number;
  repliesCount: number;
  category: "all" | "picky" | "recipes" | "growth" | "general";
  comments: {
    id: string;
    author: string;
    text: string;
    time: string;
  }[];
}

export interface EduSnippet {
  id: string;
  title: string;
  subtitle: string;
  category: "Picky Eating" | "Portion Sizes" | "Essentials" | "Vitamins & Minerals";
  content: string;
  funFact: string;
  readsCount: number;
}
