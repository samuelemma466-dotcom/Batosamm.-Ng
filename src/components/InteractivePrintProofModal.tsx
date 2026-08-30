import React, { useState } from "react";
import { 
  Sparkles, 
  Layers, 
  BookOpen, 
  Printer, 
  Sliders, 
  Eye, 
  X, 
  RotateCw, 
  Check, 
  ArrowRight,
  ShieldAlert,
  Info
} from "lucide-react";

interface InteractivePrintProofModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFileName?: string;
  initialPages?: number;
  initialColorMode?: "Mono" | "Color";
  initialFinishing?: string;
  onApplySpecs?: (specs: any) => void;
}

export const InteractivePrintProofModal: React.FC<InteractivePrintProofModalProps> = ({
  isOpen,
  onClose,
  initialFileName = "Proposal_Docket_2026.pdf",
  initialPages = 32,
  initialColorMode = "Color",
  initialFinishing = "Spiral Binding",
  onApplySpecs,
}) => {
  const [activeTab, setActiveTab] = useState<"front" | "spread" | "edge">("front");
  const [paperWeight, setPaperWeight] = useState<"80gsm" | "120gsm" | "250gsm" | "300gsm">("120gsm");
  const [finishingType, setFinishingType] = useState<string>(initialFinishing || "Spiral Binding");
  const [colorMode, setColorMode] = useState<"Mono" | "Color">(initialColorMode || "Color");
  const [shimmerEffect, setShimmerEffect] = useState<"none" | "gold_foil" | "spot_uv" | "silver_foil">("spot_uv");
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [pageIndex, setPageIndex] = useState(1);

  if (!isOpen) return null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const getSpineThickness = () => {
    if (paperWeight === "300gsm") return `${Math.max(6, Math.min(28, initialPages * 0.45))}mm`;
    if (paperWeight === "250gsm") return `${Math.max(5, Math.min(24, initialPages * 0.35))}mm`;
    if (paperWeight === "120gsm") return `${Math.max(4, Math.min(18, initialPages * 0.2))}mm`;
    return `${Math.max(3, Math.min(14, initialPages * 0.12))}mm`;
  };

  return (
    <div className="fixed inset-0 z-[125] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 overflow-y-auto print:hidden">
      <div className="relative w-full max-w-4xl bg-zinc-950 rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-900 border-b border-zinc-800 text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight uppercase flex items-center gap-2">
                3D Interactive Print Proof Simulator
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  REAL-TIME SHINE & BINDERY
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400">
                Inspect physical texture, page thickness, coil mechanical binding, and specialty foil finishes before production.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Simulator Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          
          {/* 3D Visual Stage View (Left 7 Cols) */}
          <div 
            className="lg:col-span-7 p-8 sm:p-12 bg-zinc-900/60 flex flex-col items-center justify-center min-h-[420px] relative overflow-hidden border-b lg:border-b-0 lg:border-r border-zinc-800"
            onMouseMove={handleMouseMove}
          >
            {/* Ambient Lighting Grid */}
            <div 
              className="absolute inset-0 opacity-20 pointer-events-none transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(245, 158, 11, 0.25), transparent 60%)`
              }}
            />

            {/* View Switcher Tabs */}
            <div className="absolute top-4 left-6 flex items-center gap-2 bg-zinc-900 p-1 rounded-xl border border-zinc-800 text-xs z-20">
              <button
                type="button"
                onClick={() => setActiveTab("front")}
                className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                  activeTab === "front" ? "bg-amber-500 text-zinc-950 font-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                Cover Proof
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("spread")}
                className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                  activeTab === "spread" ? "bg-amber-500 text-zinc-950 font-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                Inside Spread
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("edge")}
                className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                  activeTab === "edge" ? "bg-amber-500 text-zinc-950 font-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                Spine & Edge ({getSpineThickness()})
              </button>
            </div>

            {/* 3D Simulated Book / Document Mockup */}
            <div className="relative w-64 sm:w-72 aspect-[1/1.414] bg-white rounded-r-xl rounded-l-sm shadow-2xl transition-all duration-300 flex flex-col justify-between p-6 overflow-hidden border-r-4 border-b-4 border-zinc-400 text-zinc-900 group">
              
              {/* Dynamic Spot UV / Hot Foil Shimmer Layer based on cursor */}
              {shimmerEffect !== "none" && (
                <div
                  className="absolute inset-0 pointer-events-none transition-all duration-75 mix-blend-overlay"
                  style={{
                    background: shimmerEffect === "gold_foil"
                      ? `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(234, 179, 8, 0.8) 0%, rgba(217, 119, 6, 0.4) 30%, transparent 70%)`
                      : shimmerEffect === "silver_foil"
                      ? `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(255, 255, 255, 0.9) 0%, rgba(203, 213, 225, 0.4) 35%, transparent 70%)`
                      : `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(255, 255, 255, 0.6) 0%, transparent 60%)`
                  }}
                />
              )}

              {/* Binding Visual representation on left side */}
              {finishingType === "Spiral Binding" && (
                <div className="absolute left-0 top-0 bottom-0 w-5 bg-zinc-200 border-r border-zinc-400 flex flex-col justify-between py-2 items-center z-10">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div key={i} className="w-4 h-2 bg-zinc-800 rounded-full shadow-inner transform -rotate-12 border border-zinc-600" />
                  ))}
                </div>
              )}

              {finishingType === "Hardback Cover" && (
                <div className="absolute left-0 top-0 bottom-0 w-3 bg-amber-950 border-r-2 border-amber-700/80 z-10 shadow-lg" />
              )}

              {finishingType === "Stapling" && (
                <div className="absolute left-1 top-0 bottom-0 w-2 flex flex-col justify-around items-center z-10">
                  <div className="w-1.5 h-6 bg-zinc-500 rounded-sm shadow-sm" />
                  <div className="w-1.5 h-6 bg-zinc-500 rounded-sm shadow-sm" />
                </div>
              )}

              {/* Inside Front Content */}
              {activeTab === "front" && (
                <div className="h-full flex flex-col justify-between pl-4 relative z-0">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] font-mono font-bold px-2 py-0.5 rounded bg-zinc-900 text-white uppercase tracking-widest">
                        {colorMode} LASER
                      </span>
                      <span className="text-[8px] font-mono font-bold text-zinc-400">
                        {paperWeight}
                      </span>
                    </div>

                    <div className="mt-8 space-y-2">
                      <div className="w-8 h-8 rounded-lg bg-zinc-900 text-amber-400 flex items-center justify-center font-black text-xs">
                        BS
                      </div>
                      <h3 className="text-base font-black uppercase text-zinc-950 tracking-tight leading-tight">
                        {initialFileName.replace(/\.[^/.]+$/, "")}
                      </h3>
                      <p className="text-[10px] text-zinc-500 font-semibold line-clamp-2">
                        Official High-Definition Print Proof Produced by Vanguard BATO SAM Print Hub.
                      </p>
                    </div>
                  </div>

                  {/* Specialty Finish Badge On Mockup */}
                  <div className="pt-6 border-t border-zinc-200 flex items-center justify-between text-[9px] font-mono font-bold">
                    <span className="text-zinc-400">{initialPages} PAGES</span>
                    <span className="text-amber-600 uppercase flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      {shimmerEffect.replace("_", " ")}
                    </span>
                  </div>
                </div>
              )}

              {activeTab === "spread" && (
                <div className="h-full flex flex-col justify-between pl-4 text-xs font-serif text-zinc-800">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[8px] font-mono text-zinc-400 uppercase">
                      <span>PAGE 0{pageIndex}</span>
                      <span>BATO SAM LASER PROOF</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-700 font-sans">
                      "Excellence in digital print production starts with calibrated color gamuts, optical density controls, and rigid mechanical bindery tolerances."
                    </p>
                    <div className="space-y-1.5 pt-2">
                      <div className="h-2 w-full bg-zinc-200 rounded" />
                      <div className="h-2 w-5/6 bg-zinc-200 rounded" />
                      <div className="h-2 w-4/6 bg-zinc-200 rounded" />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-zinc-200">
                    <button 
                      onClick={() => setPageIndex(Math.max(1, pageIndex - 1))}
                      disabled={pageIndex <= 1}
                      className="text-[10px] font-bold text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                    >
                      ← Prev Page
                    </button>
                    <span className="font-mono text-[9px] text-zinc-500 font-bold">{pageIndex} of {initialPages}</span>
                    <button 
                      onClick={() => setPageIndex(Math.min(initialPages, pageIndex + 1))}
                      disabled={pageIndex >= initialPages}
                      className="text-[10px] font-bold text-zinc-400 hover:text-zinc-900 disabled:opacity-30 cursor-pointer"
                    >
                      Next Page →
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "edge" && (
                <div className="h-full flex flex-col justify-center items-center text-center space-y-4">
                  <Layers className="w-12 h-12 text-amber-500" />
                  <div>
                    <h4 className="text-sm font-black text-zinc-950 uppercase">Calculated Block Spine</h4>
                    <p className="text-2xl font-black font-mono text-amber-600 mt-1">{getSpineThickness()}</p>
                    <p className="text-[10px] text-zinc-500 mt-1">Based on {initialPages} sheets of {paperWeight} stock.</p>
                  </div>
                </div>
              )}

            </div>

            {/* Instruction Tip */}
            <p className="text-[10px] text-zinc-400 mt-6 flex items-center gap-1.5 font-mono">
              <Eye className="w-3.5 h-3.5 text-amber-400" />
              Hover & move cursor across the book to observe specular foil and UV spot reflection angles.
            </p>
          </div>

          {/* Configuration Controls (Right 5 Cols) */}
          <div className="lg:col-span-5 p-6 sm:p-8 space-y-6 bg-zinc-950">
            <div>
              <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">
                MATERIAL & FINISH CONTROLS
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Customize paper density, binder style, and specialty embellishments.
              </p>
            </div>

            {/* Paper Weight Selector */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
                Paper Substrate Stock
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "80gsm", label: "80gsm Standard Bond", desc: "Everyday documents" },
                  { id: "120gsm", label: "120gsm Executive", desc: "Corporate presentations" },
                  { id: "250gsm", label: "250gsm Semi-Card", desc: "Posters & certificates" },
                  { id: "300gsm", label: "300gsm Heavy Cover", desc: "Rigid luxury covers" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPaperWeight(item.id as any)}
                    className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                      paperWeight === item.id
                        ? "bg-amber-500/10 border-amber-500 text-white shadow-sm"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <p className="text-xs font-bold text-zinc-200">{item.id}</p>
                    <p className="text-[9px] text-zinc-500 truncate">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Bindery Style */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
                Mechanical Binding
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["None", "Spiral Binding", "Hardback Cover", "Stapling", "Laminating"].map((fin) => (
                  <button
                    key={fin}
                    type="button"
                    onClick={() => setFinishingType(fin)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      finishingType === fin
                        ? "bg-white text-zinc-900 font-black border-white"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {fin}
                  </button>
                ))}
              </div>
            </div>

            {/* Specialty Shimmer Effect */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono font-bold text-zinc-400 uppercase flex items-center justify-between">
                <span>Specialty Embellishment</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "none", label: "Standard Matte" },
                  { id: "spot_uv", label: "Gloss Spot UV" },
                  { id: "gold_foil", label: "Gold Hot-Foil" },
                  { id: "silver_foil", label: "Silver Hologram" },
                ].map((eff) => (
                  <button
                    key={eff.id}
                    type="button"
                    onClick={() => setShimmerEffect(eff.id as any)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      shimmerEffect === eff.id
                        ? "bg-amber-500 text-zinc-950 font-black border-amber-500"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {eff.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-4 border-t border-zinc-800 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onApplySpecs) {
                    onApplySpecs({
                      paperWeight,
                      finishing: finishingType,
                      colorMode,
                      shimmerEffect,
                    });
                  }
                  onClose();
                }}
                className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Apply Specs to Order</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default InteractivePrintProofModal;
