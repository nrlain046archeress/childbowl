import { useState, FormEvent } from "react";
import { UserAccount, GrowthRecord } from "../types";
import { PlusCircle, Trash2, TrendingUp, Scale, AlertCircle, ShieldAlert } from "lucide-react";

interface GrowthTrackProps {
  currentUser: UserAccount | null;
  growthLogs: GrowthRecord[];
  onAddLog: (log: Omit<GrowthRecord, "id" | "bmi">) => void;
  onDeleteLog: (id: string) => void;
  onUpgradeRequest: () => void;
}

export default function GrowthTrack({ currentUser, growthLogs, onAddLog, onDeleteLog, onUpgradeRequest }: GrowthTrackProps) {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [logDate, setLogDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const isLocked = !currentUser || currentUser.subscriptionTier === "free";

  const calculateBMIInRealtime = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!w || !h) return 0;
    const heightInMeters = h / 100;
    return parseFloat((w / (heightInMeters * heightInMeters)).toFixed(1));
  };

  const getBMICategory = (bmi: number) => {
    if (bmi <= 0) return "-";
    if (bmi < 14) return "Underweight (Monitor nutrient density)";
    if (bmi >= 14 && bmi <= 17.5) return "Healthy Range (Steady progression!)";
    return "Above Healthy Average (Consult advice)";
  };

  const handleAddLogSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!w || w <= 0 || w > 150) {
      setErrorMessage("Please input a logical weight assessment (e.g. 5kg to 80kg)");
      return;
    }
    if (!h || h <= 0 || h > 250) {
      setErrorMessage("Please input a logical height assessment (e.g. 50cm to 180cm)");
      return;
    }

    onAddLog({
      date: logDate,
      weight: w,
      height: h,
      notes: notes || "Regular health metric monitor"
    });

    setWeight("");
    setHeight("");
    setNotes("");
  };

  const currentBMI = calculateBMIInRealtime();

  // SVG CHART PARAMETERS PREPARATION
  const renderChart = () => {
    if (growthLogs.length === 0) {
      return (
        <div className="h-48 bg-white/40 backdrop-blur-xs border border-white/60 rounded-2xl flex flex-col items-center justify-center text-center p-4">
          <TrendingUp className="w-8 h-8 text-orange-300 mb-2" />
          <p className="text-xs text-slate-500 font-bold">No sufficient timeline data to draft physical trajectory charts</p>
          <p className="text-[10px] text-slate-400 mt-1">Please add at least 1 growth tracking log statement first</p>
        </div>
      );
    }

    // Sort growth logs chronologically for correct SVG line mapping
    const sortedLogs = [...growthLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const weights = sortedLogs.map(l => l.weight);
    const heights = sortedLogs.map(l => l.height);
    
    const maxWeight = Math.max(...weights, 10);
    const minWeight = Math.min(...weights, 2) * 0.9;
    const maxHeight = Math.max(...heights, 80);
    const minHeight = Math.min(...heights, 40) * 0.95;

    const width = 450;
    const heightSvg = 180;
    const padding = 35;

    const pointStep = sortedLogs.length > 1 ? (width - padding * 2) / (sortedLogs.length - 1) : 0;

    // Build Weight and Height paths coordinates
    const weightPoints: { x: number; y: number }[] = [];
    const heightPoints: { x: number; y: number }[] = [];

    sortedLogs.forEach((log, index) => {
      const x = padding + index * pointStep;
      
      // Calculate Y proportional
      const weightRange = maxWeight - minWeight || 1;
      const wy = heightSvg - padding - ((log.weight - minWeight) / weightRange) * (heightSvg - padding * 2);
      weightPoints.push({ x, y: wy });

      const heightRange = maxHeight - minHeight || 1;
      const hy = heightSvg - padding - ((log.height - minHeight) / heightRange) * (heightSvg - padding * 2);
      heightPoints.push({ x, y: hy });
    });

    const weightPath = weightPoints.length > 1
      ? `M ${weightPoints[0].x} ${weightPoints[0].y} ` + weightPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
      : "";

    const heightPath = heightPoints.length > 1
      ? `M ${heightPoints[0].x} ${heightPoints[0].y} ` + heightPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
      : "";

    return (
      <div className="bg-white/40 backdrop-blur-xs p-4 rounded-2xl border border-white/60 mt-4 overflow-hidden">
        <div className="flex justify-between items-center mb-3">
          <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Growth Trajectory Timeline</h5>
          <div className="flex gap-4 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 bg-orange-500 rounded-full" />
              <span className="text-slate-700 font-bold">Weight (kg)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 bg-sky-500 rounded-full" />
              <span className="text-slate-705 font-bold">Height (cm)</span>
            </div>
          </div>
        </div>

        <svg viewBox={`0 0 ${width} ${heightSvg}`} className="w-full h-auto overflow-visible select-none font-sans">
          {/* Grid rules */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="3" />
          <line x1={padding} y1={heightSvg / 2} x2={width - padding} y2={heightSvg / 2} stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeDasharray="3" />
          <line x1={padding} y1={heightSvg - padding} x2={width - padding} y2={heightSvg - padding} stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" />
          
          {/* Y Axis min/max limits labels */}
          <text x={padding - 6} y={padding + 3} className="text-[8px] fill-slate-400 font-bold font-mono text-right" textAnchor="end">
            {maxWeight.toFixed(0)} kg
          </text>
          <text x={padding - 6} y={heightSvg - padding + 3} className="text-[8px] fill-slate-400 font-bold font-mono text-right" textAnchor="end">
            {minWeight.toFixed(0)} kg
          </text>

          <text x={width - padding + 6} y={padding + 3} className="text-[8px] fill-slate-400 font-bold font-mono text-left" textAnchor="start">
            {maxHeight.toFixed(0)} cm
          </text>
          <text x={width - padding + 6} y={heightSvg - padding + 3} className="text-[8px] fill-slate-400 font-bold font-mono text-left" textAnchor="start">
            {minHeight.toFixed(0)} cm
          </text>

          {/* Lines paths mapping */}
          {weightPath && (
            <path d={weightPath} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {heightPath && (
            <path d={heightPath} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}

          {/* Scatter points */}
          {sortedLogs.map((log, index) => {
            const wp = weightPoints[index];
            const hp = heightPoints[index];
            if (!wp || !hp) return null;
            return (
              <g key={log.id}>
                {/* Vertical helper line */}
                <line x1={wp.x} y1={padding} x2={wp.x} y2={heightSvg - padding} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                
                {/* Weight points circle */}
                <circle cx={wp.x} cy={wp.y} r="4.5" fill="#ffffff" stroke="#f97316" strokeWidth="2.5" className="cursor-pointer" />
                
                {/* Height points circle */}
                <circle cx={hp.x} cy={hp.y} r="4.5" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2.5" className="cursor-pointer" />

                {/* X labels */}
                <text x={wp.x} y={heightSvg - padding + 15} className="text-[8px] fill-slate-550 font-extrabold" textAnchor="middle">
                  {new Date(log.date).toLocaleDateString([], { month: "short", day: "numeric" })}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="glass-container rounded-3xl p-6 shadow-xs mb-6 relative overflow-hidden transition-all duration-300">
      {/* LOCKED NOTIFICATION DUCT */}
      {isLocked && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-md z-40 flex flex-col items-center justify-center text-center p-6 transition-all duration-300">
          <div className="w-14 h-14 bg-orange-100/80 rounded-2xl flex items-center justify-center text-orange-600 border border-orange-200/50 mb-4 shadow-sm animate-bounce">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <span className="text-[9px] bg-orange-100 text-orange-850 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-2 border border-orange-250/50">
            PREMIUM PRIVILEGE MODULE
          </span>
          <h4 className="font-extrabold text-slate-900 text-lg tracking-tight max-w-sm">
            Child Growth Tracking & Dynamic Charts
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed font-semibold">
            Height & Weight milestones, instant BMI trajectory feedback, and interactive line-curves require a premium subscription or active trial.
          </p>
          
          <div className="mt-5 flex gap-2 w-full max-w-xs">
            <button
              id="btn-growth-trial-unlock"
              onClick={onUpgradeRequest}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-xl transition shadow-xs cursor-pointer select-none"
            >
              Unlock In 1-Tap!
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE DASHBOARD HEADER */}
      <div className="pb-4 mb-4 border-b border-white/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[9px] bg-orange-100 text-orange-850 border border-orange-200/50 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Health Monitoring Room
          </span>
          <h3 className="font-extrabold text-slate-900 text-xl tracking-tight mt-2.5">
            Child Growth Tracking Monitor
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Real-time weight and height milestones evaluation with automated BMI indices.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PHYSICAL LOG FORM */}
        <div className="lg:col-span-5 bg-white/40 backdrop-blur-xs p-4 rounded-2xl border border-white/60 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <Scale className="w-4 h-4 text-orange-500" />
            <h4 className="font-bold text-xs text-slate-700 uppercase tracking-widest">Register Milestone</h4>
          </div>

          <form onSubmit={handleAddLogSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Weight (kg)</label>
                <input
                  id="growth-inp-weight"
                  type="number"
                  step="0.1"
                  required
                  placeholder="e.g. 14.5"
                  className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Height (cm)</label>
                <input
                  id="growth-inp-height"
                  type="number"
                  step="0.1"
                  required
                  placeholder="e.g. 96.5"
                  className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Log Date</label>
                <input
                  id="growth-inp-date"
                  type="date"
                  required
                  className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Real-time BMI</label>
                <div className="bg-orange-50 border border-orange-100 rounded-xl px-2.5 py-2 text-orange-850 font-black text-xs flex items-center justify-between">
                  <span>{currentBMI > 0 ? currentBMI : "Waiting"}</span>
                  {currentBMI > 0 && <span className="text-[8px] tracking-tight bg-white px-1.5 py-0.5 rounded text-orange-900 border">BMI Unit</span>}
                </div>
              </div>
            </div>

            {currentBMI > 0 && (
              <div className="bg-white/80 p-2.5 rounded-xl border border-orange-150/40 inline-block w-full">
                <span className="text-[9.5px] text-orange-705 block font-extrabold uppercase tracking-wide">Dynamic Clinical Assessment</span>
                <span className="text-xs text-slate-750 font-bold mt-0.5 block">{getBMICategory(currentBMI)}</span>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Activity Notes or Pediatric advice</label>
              <input
                id="growth-inp-notes"
                type="text"
                placeholder="e.g. Child had minor teething fever but robust appetite"
                className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {errorMessage && (
              <p className="text-[11px] text-red-650 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errorMessage}
              </p>
            )}

            <button
              id="btn-growth-submit"
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition flex items-center justify-center gap-1 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 shadow-inner" /> Commit To History
            </button>
          </form>
        </div>

        {/* TRACKING TIMELINE CHART & LOG TABLE */}
        <div className="lg:col-span-7 space-y-4">
          {renderChart()}

          {/* HISTORIC RECORDS */}
          <div className="bg-white/40 backdrop-blur-xs p-4 rounded-2xl border border-white/60 shadow-xs">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
              <PlusCircle className="w-3.5 h-3.5 text-orange-400" />
              Recorded Growth Milestones
            </h4>
            
            {growthLogs.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2 text-center font-semibold">No physical milestone measurements logged yet.</p>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-2">
                {growthLogs.map((log) => (
                  <div key={log.id} className="bg-white/60 backdrop-blur-xs p-3.5 rounded-xl border border-white/80 flex justify-between items-center gap-3 hover:shadow-xs transition duration-150">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{new Date(log.date).toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" })}</span>
                        <span className="text-[9.5px] font-extrabold text-orange-850 bg-orange-50 border border-orange-100 px-1.5 rounded">{log.bmi.toFixed(1)} BMI</span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 mt-1">
                        Weight: <strong className="text-slate-700 font-bold">{log.weight} kg</strong> • Height: <strong className="text-slate-700 font-bold">{log.height} cm</strong>
                      </p>
                      {log.notes && (
                        <p className="text-[10px] text-orange-700 italic mt-0.5">Notes: {log.notes}</p>
                      )}
                    </div>
                    <button
                      id={`btn-growth-del-${log.id}`}
                      onClick={() => onDeleteLog(log.id)}
                      className="text-slate-400 hover:text-red-650 p-2 hover:bg-white border border-transparent hover:border-white rounded-lg transition cursor-pointer"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
