import { useState } from "react";
import { EduSnippet } from "../types";
import { BookOpen, Lightbulb } from "lucide-react";

export default function EducationalTips() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | "Picky Eating" | "Portion Sizes" | "Essentials" | "Vitamins & Minerals">("All");
  const [openedTipId, setOpenedTipId] = useState<string | null>("1");

  const tips: EduSnippet[] = [
    {
      id: "1",
      title: "The division of responsibility in feeding",
      subtitle: "The gold pediatric standard for peaceful plate environments",
      category: "Picky Eating",
      content: "The division of responsibility states that the parent represents the WHAT, WHEN, and WHERE of feeding, while the child represents the WHETHER and HOW MUCH. It is your job as a parent to put healthy meals on the table at fixed intervals. It is completely the child's job to decide. Forcing empty-plate finishing breeds severe food power struggles.",
      funFact: "Studies show children offered foods freely without pressure end up trying new ingredients 3x faster!",
      readsCount: 1482
    },
    {
      id: "2",
      title: "The Rule of 15: Overcoming texture refusal",
      subtitle: "Understanding natural neophobia variables in children",
      category: "Picky Eating",
      content: "A child may reject a newly introduced food up to 15 discrete times before their taste pathways register it as normal and safe. Most parents stop serving an ingredient after 3 rejections, assuming the kid 'despises' it. Continue cooking and plate-sharing without making comments or demanding they eat it.",
      funFact: "Simply letting the child touch, squash, or smell an ingredient counts as a successful sensory trial!",
      readsCount: 924
    },
    {
      id: "3",
      title: "Estimating toddler portions with standard fists",
      subtitle: "Prevent parent anxiety by estimating exact biological needs",
      category: "Portion Sizes",
      content: "Toddler bellies are tiny—approximately the size of their own double clenched fists. A proper child portion density is 1 tablespoon of each food group category per year of age. For example, a 3 year old only needs 3 tablespoons of mashed butternut squash, not a massive adult soup bowl.",
      funFact: "Over-portioning plate sizes is the #1 cause of immediate plate refusals in children under 5 years old.",
      readsCount: 1245
    },
    {
      id: "4",
      title: "Iron & Vitamin C: The absorption amplification",
      subtitle: "Optimizing mineral bioavailability in active systems",
      category: "Essentials",
      content: "Plant-based non-heme iron (found in lentils, spinach, and quinoa) is tough for children's bodies to absorb. Pairing these foods with Vitamin C (such as a squeeze of lemon juice, orange segments, or bell pepper pieces) increases the mineral absorption index inside the intestines by over 200%!",
      funFact: "Iron deficiency is the single most common cause of lethargy and delayed motor focus traits in developing infants.",
      readsCount: 884
    },
    {
      id: "5",
      title: "The hidden sodium traps in processed biscuits",
      subtitle: "Identifying risk areas in morning convenience products",
      category: "Vitamins & Minerals",
      content: "Toddlers require very minimal supplemental sodium (normally less than 1000mg/day). Commercial snack packages and teething cookies are packed with hidden sodium that overworks young kidneys. Prioritize raw slices of crisp apples or soft avocado fingers as snack alternatives.",
      funFact: "Natural unprocessed berries have less than 1mg of sodium while a slice of processed bread has over 150mg!",
      readsCount: 651
    }
  ];

  const categories = ["All", "Picky Eating", "Portion Sizes", "Essentials", "Vitamins & Minerals"] as const;

  const filteredTips = selectedCategory === "All" 
    ? tips 
    : tips.filter(tip => tip.category === selectedCategory);

  return (
    <div className="glass-container rounded-3xl p-6 shadow-xs mb-6">
      <div className="mb-4">
        <span className="text-[9px] bg-orange-100 text-orange-850 border border-orange-200/50 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Simple Educational Library
        </span>
        <h3 className="font-extrabold text-slate-900 text-xl tracking-tight mt-2.5">
          Pediatric Nutrition Knowledge Snippets
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Vetted developmental tips to build parenting confidence and encourage stress-free meals.
        </p>
      </div>

      {/* FILTER BUTTON TILES */}
      <div className="flex flex-wrap gap-1.5 border-b border-white/50 pb-3 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            id={`btn-edu-cat-${cat.replace(/\s+/g, "-")}`}
            onClick={() => {
              setSelectedCategory(cat);
              const firstOfSet = cat === "All" ? "1" : tips.find(t => t.category === cat)?.id;
              if (firstOfSet) setOpenedTipId(firstOfSet);
            }}
            className={`text-[10px] py-1.5 px-3.5 rounded-full border font-bold transition duration-200 cursor-pointer ${
              selectedCategory === cat
                ? "bg-orange-500 text-white border-orange-500 shadow-xs"
                : "bg-white/60 text-slate-600 border-white/80 hover:bg-white/85"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* SIDE BAR TITLES LIST */}
        <div className="md:col-span-4 space-y-2 max-h-[280px] overflow-y-auto">
          {filteredTips.map((tip) => (
            <button
              key={tip.id}
              id={`btn-edu-art-${tip.id}`}
              onClick={() => setOpenedTipId(tip.id)}
              className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all duration-200 cursor-pointer ${
                openedTipId === tip.id
                  ? "bg-orange-50/40 border-orange-300 text-orange-950 font-bold shadow-xs"
                  : "bg-white/50 border-white/80 hover:bg-white/80 text-slate-700"
              }`}
            >
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[8px] bg-white/70 px-1.5 py-0.5 rounded text-slate-650 uppercase font-black border border-white/90">
                  {tip.category}
                </span>
                <span className="text-[8.5px] text-slate-400 font-semibold">{tip.readsCount} views</span>
              </div>
              <h4 className="font-bold text-slate-850 leading-tight truncate">{tip.title}</h4>
            </button>
          ))}
        </div>

        {/* DETAILS PANEL DISPLAY */}
        <div className="md:col-span-8">
          {openedTipId && tips.find(t => t.id === openedTipId) ? (
            (() => {
              const tip = tips.find(t => t.id === openedTipId)!;
              return (
                <div className="bg-white/40 backdrop-blur-xs p-5 rounded-2xl border border-white/60 shadow-xs animate-fade-in">
                  <div className="mb-3">
                    <span className="text-[9px] text-orange-850 bg-orange-100 border border-orange-200/50 px-2 py-0.5 rounded uppercase font-extrabold tracking-wide">
                      {tip.category} snippet
                    </span>
                    <h4 className="font-extrabold text-slate-900 text-base mt-2 leading-snug">{tip.title}</h4>
                    <p className="text-xs text-slate-500 italic mt-0.5">{tip.subtitle}</p>
                  </div>

                  <p className="text-slate-700 text-xs leading-relaxed bg-white/50 p-4 rounded-xl border border-white/60">
                    {tip.content}
                  </p>

                  <div className="bg-orange-50/50 border border-orange-100/40 rounded-xl p-3 flex gap-2.5 items-start mt-3">
                    <Lightbulb className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[9.5px] text-orange-950 font-extrabold uppercase block tracking-wider">Quick Lesson / Fact</span>
                      <p className="text-slate-700 text-[11px] mt-0.5 leading-relaxed font-semibold">{tip.funFact}</p>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="text-center py-12 bg-white/30 rounded-2xl border border-dashed border-white/60">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-400 font-bold mt-2">Tap any category to review nutrition insights</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
