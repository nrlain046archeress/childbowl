import { SubscriptionTier, UserAccount } from "../types";
import { Check, Award, Zap } from "lucide-react";

interface SubscriptionViewProps {
  currentUser: UserAccount | null;
  onUpdateSubscription: (tier: SubscriptionTier) => void;
}

export default function SubscriptionView({ currentUser, onUpdateSubscription }: SubscriptionViewProps) {
  if (!currentUser) return null;

  const currentTier = currentUser.subscriptionTier;

  const cards = [
    {
      id: "free" as SubscriptionTier,
      name: "Free Core Plan",
      price: "RM 0.00 / month",
      desc: "Perfect for introductory nutrition guides and basic feeding recommendations.",
      features: [
        "Personalized Meal Recommendations",
        "Basic Nutritional Guidance & Portion Ratios",
        "Simple Nutrition Tip Library Access",
        "Community Discussion Forum Reading"
      ],
      notIncluded: [
        "Child Growth Monitoring Dashboard",
        "Real-time Height & Weight Percentile Tracking",
        "Interactive BMI Multi-Timeline graphs",
        "Advanced Meal Logging & Calorie Tracker",
        "Automated Long-Term AI Intake Summaries & Reports"
      ],
      color: "bg-white/40 backdrop-blur-xs border-white/60 text-slate-700",
      btnLabel: "Current Plan",
      btnAction: null,
      badge: null
    },
    {
      id: "trial" as SubscriptionTier,
      name: "7-Day Premium Trial",
      price: "RM 0.00 / first week",
      desc: "Take absolute test control of our child growth monitor tools risk-free.",
      features: [
        "All Free Tier Core Recommendations",
        "Child Growth tracking (Height & Weight logs)",
        "Real-time Automated BMI Calculation",
        "Detailed Growth History Analytics SVG Charts",
        "Digital Intake Tracker (Log meals & snacks)",
        "Advanced Calorie Breakdown (RM3.99/mo level preview)"
      ],
      notIncluded: [
        "Automated PDF summaries (requires paid premium upgrade)"
      ],
      color: "bg-orange-100/35 backdrop-blur-xs border-orange-250/30 text-orange-950",
      btnLabel: currentTier === "trial" ? "Active Trial Running" : (currentTier === "premium" ? "Premium Active" : "Start Free Trial"),
      btnAction: currentTier === "free" ? () => onUpdateSubscription("trial") : null,
      badge: "Trial"
    },
    {
      id: "premium" as SubscriptionTier,
      name: "ChildBowl Premium",
      price: "RM 3.99 / month",
      desc: "The ultimately comprehensive toolkit for dedicated pediatric wellness mapping.",
      features: [
        "EVERY Meal Recommendation & Sensory Substitution Choice",
        "Age-Specific Portions advice",
        "FULL Interactive Child Growth Monitor",
        "Real-time weight / height graph and BMI trajectory",
        "Advanced Digital Intake tracker & detailed Calorie/Macro splits",
        "AI automated long-term growth summary report generation",
        "Full forum creating & interaction rights"
      ],
      notIncluded: [],
      color: "bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-amber-500/20 backdrop-blur-xs border-orange-355/50 text-slate-800",
      btnLabel: currentTier === "premium" ? "Active VIP Premium" : "Upgrade to Premium",
      btnAction: currentTier !== "premium" ? () => onUpdateSubscription("premium") : null,
      badge: "Best Value"
    }
  ];

  return (
    <div className="glass-container rounded-3xl p-6 mb-6">
      <div className="text-center mb-6 max-w-lg mx-auto">
        <h3 className="font-extrabold text-slate-900 text-xl tracking-tight flex items-center justify-center gap-2">
          <Zap className="w-5 h-5 text-orange-500 fill-orange-500" />
          Subscription & Feature Tiers
        </h3>
        <p className="text-xs text-slate-550 mt-1 font-semibold">
          Explore nutritional reports and keep tabs on health logs safely. Upgrade or try the active premium preview anytime you like.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card) => {
          const isActive = currentTier === card.id;
          return (
            <div
              key={card.id}
              className={`rounded-2xl border p-4.5 flex flex-col justify-between transition-all duration-300 shadow-xs ${card.color} ${
                isActive ? "ring-2 ring-offset-2 ring-orange-500/50 shadow-md transform scale-[1.02]" : ""
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-extrabold text-sm text-slate-900">{card.name}</h4>
                  {card.badge && (
                    <span className="bg-orange-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {card.badge}
                    </span>
                  )}
                </div>
                <div className="mb-3">
                  <span className="font-black text-slate-900 text-lg">{card.price}</span>
                </div>
                <p className="text-[11px] text-slate-550 mb-4 leading-relaxed font-semibold">{card.desc}</p>
                
                <div className="space-y-2 border-t border-dashed border-slate-205 pt-3">
                  <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Plan Highlights</p>
                  {card.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 font-semibold">
                      <Check className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                      <span className="text-[10.5px] text-slate-700 leading-tight">{feat}</span>
                    </div>
                  ))}

                  {card.notIncluded.length > 0 && (
                    <>
                      <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mt-3">Locked Features</p>
                      {card.notIncluded.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 opacity-40 font-semibold">
                          <Check className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="text-[10.5px] text-slate-550 leading-tight line-through">{feat}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-dashed border-slate-205">
                {card.btnAction ? (
                  <button
                    id={`btn-upgrade-${card.id}`}
                    onClick={card.btnAction}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-xl transition duration-200 select-none shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 shadow-inner animate-pulse" />
                    {card.btnLabel}
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full bg-white/30 text-slate-400 text-xs font-bold py-2.5 rounded-xl cursor-not-allowed select-none border border-white/60"
                  >
                    {isActive ? "✓ " + card.btnLabel : "Not Available"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
