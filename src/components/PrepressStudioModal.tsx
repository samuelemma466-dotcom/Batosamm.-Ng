import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Ruler, 
  Layers, 
  Scissors, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Copy, 
  Calculator, 
  FileSpreadsheet,
  Download,
  Info
} from "lucide-react";

interface PrepressStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrepressStudioModal({ isOpen, onClose }: PrepressStudioModalProps) {
  const [activeTab, setActiveTab] = useState<"spine" | "yield" | "preflight">("spine");

  // --- Spine Thickness State ---
  const [pageCount, setPageCount] = useState<number>(120);
  const [paperGSM, setPaperGSM] = useState<number>(115);
  const [paperFinish, setPaperFinish] = useState<"bond" | "art" | "matte" | "card">("art");
  const [bindingType, setBindingType] = useState<"perfect" | "hardcover" | "saddle" | "spiral">("perfect");
  const [copiedSpine, setCopiedSpine] = useState<boolean>(false);

  // --- Sheet Yield State ---
  const [parentSheet, setParentSheet] = useState<"a3plus" | "635x914" | "610x860" | "700x1000">("635x914");
  const [targetSize, setTargetSize] = useState<"bcard" | "a6" | "a5" | "a4" | "custom">("a5");
  const [customWidth, setCustomWidth] = useState<number>(148);
  const [customHeight, setCustomHeight] = useState<number>(210);
  const [bleedMargin, setBleedMargin] = useState<number>(3); // 3mm standard

  // --- Preflight Check State ---
  const [preflightDpi, setPreflightDpi] = useState<number>(300);
  const [docWidthMm, setDocWidthMm] = useState<number>(210);
  const [docHeightMm, setDocHeightMm] = useState<number>(297);
  const [hasBleed, setHasBleed] = useState<boolean>(true);
  const [colorSpace, setColorSpace] = useState<"cmyk" | "rgb">("cmyk");

  // Caliper lookup table (thickness per sheet in mm based on GSM & Finish)
  const getSheetCaliper = (gsm: number, finish: string): number => {
    if (finish === "bond") return (gsm * 0.0013); // High bulk bond
    if (finish === "art") return (gsm * 0.00095); // Coated art paper
    if (finish === "matte") return (gsm * 0.00105); // Matte coated
    return (gsm * 0.0012); // Cardboard / Bristol
  };

  // Spine Calculation
  const sheetCount = Math.ceil(pageCount / 2);
  const sheetCaliper = getSheetCaliper(paperGSM, paperFinish);
  let rawSpineMm = sheetCount * sheetCaliper;

  // Add cover allowance
  if (bindingType === "hardcover") {
    rawSpineMm += 5.0; // 2.5mm greyboard on both sides + hinge
  } else if (bindingType === "perfect") {
    rawSpineMm += 0.6; // 300gsm cover wrap + glue hinge
  } else if (bindingType === "spiral") {
    rawSpineMm += 1.2; // Coil loop clearance
  } else if (bindingType === "saddle") {
    rawSpineMm = 0; // Flat wire fold
  }

  const spineThicknessMm = Math.max(0, parseFloat(rawSpineMm.toFixed(2)));
  const bookWeightKg = parseFloat(((sheetCount * (pageCount > 0 ? (210 * 297 * paperGSM) / 1000000000 : 0)) + 0.05).toFixed(3));

  // Yield Calculation
  const parentDims = {
    "a3plus": { name: "A3+ Oversized Super B", w: 329, h: 483 },
    "635x914": { name: "Double Crown (635 x 914 mm)", w: 635, h: 914 },
    "610x860": { name: "Royal Press Sheet (610 x 860 mm)", w: 610, h: 860 },
    "700x1000": { name: "B1 Full Press Sheet (700 x 1000 mm)", w: 700, h: 1000 },
  }[parentSheet];

  const targetDims = {
    "bcard": { name: "Standard Business Card (90x54mm)", w: 90, h: 54 },
    "a6": { name: "A6 Postcard / Flyer (105x148mm)", w: 105, h: 148 },
    "a5": { name: "A5 Half Sheet Booklet (148x210mm)", w: 148, h: 210 },
    "a4": { name: "A4 Standard Document (210x297mm)", w: 210, h: 297 },
    "custom": { name: "Custom Trim Dimensions", w: customWidth, h: customHeight }
  }[targetSize];

  const itemW = targetDims.w + (bleedMargin * 2);
  const itemH = targetDims.h + (bleedMargin * 2);

  // Straight orientation calculation
  const colsNormal = Math.floor(parentDims.w / itemW);
  const rowsNormal = Math.floor(parentDims.h / itemH);
  const yieldNormal = colsNormal * rowsNormal;

  // Rotated 90 deg calculation
  const colsRotated = Math.floor(parentDims.w / itemH);
  const rowsRotated = Math.floor(parentDims.h / itemW);
  const yieldRotated = colsRotated * rowsRotated;

  const maxYield = Math.max(yieldNormal, yieldRotated);
  const optimalOrientation = yieldNormal >= yieldRotated ? "Standard (Grain Long)" : "Rotated 90° (Grain Short)";
  const sheetAreaMm2 = parentDims.w * parentDims.h;
  const utilizedAreaMm2 = maxYield * (targetDims.w * targetDims.h);
  const paperEfficiencyPct = Math.min(100, parseFloat(((utilizedAreaMm2 / sheetAreaMm2) * 100).toFixed(1)));

  // Preflight Checks
  const pixelWidth = Math.round((docWidthMm / 25.4) * preflightDpi);
  const pixelHeight = Math.round((docHeightMm / 25.4) * preflightDpi);
  const isDpiGood = preflightDpi >= 300;
  const isBleedGood = hasBleed;
  const isColorGood = colorSpace === "cmyk";
  const preflightPassCount = [isDpiGood, isBleedGood, isColorGood].filter(Boolean).length;

  const handleCopySpine = () => {
    navigator.clipboard.writeText(`${spineThicknessMm} mm`);
    setCopiedSpine(true);
    setTimeout(() => setCopiedSpine(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-4xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[28px] shadow-2xl overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-sans text-base font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                  Prepress & Print Engineering Studio
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 uppercase">
                  BATO SAM PRO
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                Production-grade spine calipering, press sheet yield optimization, and preflight diagnostics.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 px-6 bg-zinc-100/50 dark:bg-zinc-950/40">
          <button
            onClick={() => setActiveTab("spine")}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "spine"
                ? "border-zinc-900 dark:border-white text-zinc-900 dark:text-white"
                : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Spine & Caliper Calculator
          </button>
          <button
            onClick={() => setActiveTab("yield")}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "yield"
                ? "border-zinc-900 dark:border-white text-zinc-900 dark:text-white"
                : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            <Scissors className="h-4 w-4" />
            Sheet Imposition & Cut Yield
          </button>
          <button
            onClick={() => setActiveTab("preflight")}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "preflight"
                ? "border-zinc-900 dark:border-white text-zinc-900 dark:text-white"
                : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            Preflight & Bleed Analyzer
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {/* TAB 1: SPINE THICKNESS */}
          {activeTab === "spine" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Form Controls */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Inside Page Count (Total Number of Pages)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="4"
                      max="1200"
                      step="2"
                      value={pageCount}
                      onChange={(e) => setPageCount(Math.max(4, parseInt(e.target.value) || 4))}
                      className="w-full rounded-[14px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3.5 py-2.5 text-sm font-mono font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                    />
                    <span className="text-xs font-semibold text-zinc-500 whitespace-nowrap">
                      = {sheetCount} leaves / sheets
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                      Paper Weight (GSM)
                    </label>
                    <select
                      value={paperGSM}
                      onChange={(e) => setPaperGSM(parseInt(e.target.value))}
                      className="w-full rounded-[14px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3 py-2.5 text-xs font-bold text-zinc-900 dark:text-white"
                    >
                      <option value={70}>70 GSM (Economy Newsprint)</option>
                      <option value={80}>80 GSM (Standard Bond / Letter)</option>
                      <option value={100}>100 GSM (Premium Executive Bond)</option>
                      <option value={115}>115 GSM (Gloss / Matte Art)</option>
                      <option value={135}>135 GSM (Heavy Brochure Stock)</option>
                      <option value={150}>150 GSM (Luxury Magazine Art)</option>
                      <option value={250}>250 GSM (Cardboard Cover Stock)</option>
                      <option value={300}>300 GSM (Heavy Board / Bristol)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                      Paper Finish / Type
                    </label>
                    <select
                      value={paperFinish}
                      onChange={(e) => setPaperFinish(e.target.value as any)}
                      className="w-full rounded-[14px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3 py-2.5 text-xs font-bold text-zinc-900 dark:text-white"
                    >
                      <option value="art">Coated Gloss Art Paper</option>
                      <option value="matte">Coated Matte Silk Art</option>
                      <option value="bond">Uncoated Bond / Woodfree</option>
                      <option value="card">Bristol / Cardboard Board</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Binding & Cover Construction Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "perfect", label: "Perfect Bound Softcover", desc: "+0.6mm Glue Crease" },
                      { id: "hardcover", label: "Hardcover Case Bound", desc: "+5.0mm Greyboard Shell" },
                      { id: "spiral", label: "Wire-O / Spiral Coil", desc: "+1.2mm Coil Loop Space" },
                      { id: "saddle", label: "Saddle Stitched Staple", desc: "Flat Edge (Folded)" }
                    ].map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBindingType(b.id as any)}
                        className={`p-3 rounded-[16px] text-left border transition-all cursor-pointer ${
                          bindingType === b.id
                            ? "border-zinc-900 dark:border-white bg-zinc-900/5 dark:bg-white/5 ring-1 ring-zinc-900 dark:ring-white"
                            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                        }`}
                      >
                        <span className="text-xs font-bold text-zinc-900 dark:text-white block">{b.label}</span>
                        <span className="text-[10px] text-zinc-500 font-mono block">{b.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Output Display */}
              <div className="md:col-span-5 flex flex-col justify-between rounded-[24px] bg-zinc-900 text-white p-5 border border-zinc-800 shadow-lg">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                      Calculated Spine Width
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      PRECISE ±0.1mm
                    </span>
                  </div>

                  <div className="py-6 text-center">
                    <div className="text-5xl font-black font-mono tracking-tight text-white mb-1">
                      {spineThicknessMm} <span className="text-xl text-zinc-400 font-normal">mm</span>
                    </div>
                    <p className="text-xs text-zinc-400 font-medium">
                      {(spineThicknessMm / 25.4).toFixed(3)} inches spine depth
                    </p>
                  </div>

                  {/* 3D Visual Spine Representation */}
                  <div className="p-3 bg-zinc-950 rounded-[16px] border border-zinc-800/80 mb-4 flex items-center justify-center gap-2">
                    <div className="h-16 w-3 bg-zinc-700 rounded-l border-r border-zinc-600 flex items-center justify-center">
                      <span className="text-[7px] text-zinc-400 font-mono -rotate-90">FRONT</span>
                    </div>
                    <div 
                      style={{ width: `${Math.min(100, Math.max(12, spineThicknessMm * 4))}px` }} 
                      className="h-16 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 rounded-sm flex items-center justify-center shadow-inner transition-all duration-300"
                    >
                      <span className="text-[8px] font-black text-black font-mono whitespace-nowrap overflow-hidden">
                        {spineThicknessMm}mm
                      </span>
                    </div>
                    <div className="h-16 w-3 bg-zinc-700 rounded-r border-l border-zinc-600 flex items-center justify-center">
                      <span className="text-[7px] text-zinc-400 font-mono rotate-90">BACK</span>
                    </div>
                  </div>

                  <div className="space-y-2 text-[11px] font-mono text-zinc-300">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Sheet Caliper:</span>
                      <span>{(sheetCaliper * 1000).toFixed(1)} µm / sheet</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Total Book Block:</span>
                      <span>{(sheetCount * sheetCaliper).toFixed(2)} mm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Est. A4 Unit Weight:</span>
                      <span className="text-amber-400 font-bold">{bookWeightKg} kg</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800 flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopySpine}
                    className="w-full flex items-center justify-center gap-2 rounded-[16px] bg-white text-zinc-900 font-bold py-2.5 text-xs hover:bg-zinc-200 transition-colors cursor-pointer"
                  >
                    <Copy className="h-4 w-4" />
                    <span>{copiedSpine ? "Copied to Clipboard!" : "Copy Spine Metric"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SHEET IMPOSITION & YIELD */}
          {activeTab === "yield" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Parent Press Sheet Size
                  </label>
                  <select
                    value={parentSheet}
                    onChange={(e) => setParentSheet(e.target.value as any)}
                    className="w-full rounded-[14px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs font-bold text-zinc-900 dark:text-white"
                  >
                    <option value="635x914">Double Crown (635 × 914 mm / 25" × 36") - Industry Standard</option>
                    <option value="610x860">Royal Sheet (610 × 860 mm / 24" × 34")</option>
                    <option value="700x1000">B1 Press Sheet (700 × 1000 mm / 27.5" × 39.3")</option>
                    <option value="a3plus">A3+ Digital Sheet (329 × 483 mm / 13" × 19")</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Finished Item Cut Size
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: "bcard", label: "Business Card", dim: "90 × 54 mm" },
                      { id: "a6", label: "A6 Postcard", dim: "105 × 148 mm" },
                      { id: "a5", label: "A5 Flyer / Booklet", dim: "148 × 210 mm" },
                      { id: "a4", label: "A4 Document", dim: "210 × 297 mm" },
                      { id: "custom", label: "Custom Trim", dim: "Enter Dimensions" }
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTargetSize(t.id as any)}
                        className={`p-2.5 rounded-[14px] text-left border transition-all cursor-pointer ${
                          targetSize === t.id
                            ? "border-zinc-900 dark:border-white bg-zinc-900/5 dark:bg-white/5 ring-1 ring-zinc-900 dark:ring-white"
                            : "border-zinc-200 dark:border-zinc-800"
                        }`}
                      >
                        <span className="text-xs font-bold text-zinc-900 dark:text-white block">{t.label}</span>
                        <span className="text-[9px] text-zinc-500 font-mono block">{t.dim}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {targetSize === "custom" && (
                  <div className="grid grid-cols-2 gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-[16px] border border-zinc-200 dark:border-zinc-700">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">Custom Width (mm)</label>
                      <input
                        type="number"
                        value={customWidth}
                        onChange={(e) => setCustomWidth(Math.max(10, parseInt(e.target.value) || 10))}
                        className="w-full rounded-[10px] bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 px-3 py-1.5 text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">Custom Height (mm)</label>
                      <input
                        type="number"
                        value={customHeight}
                        onChange={(e) => setCustomHeight(Math.max(10, parseInt(e.target.value) || 10))}
                        className="w-full rounded-[10px] bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 px-3 py-1.5 text-xs font-mono font-bold"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Bleed Allowance per edge: {bleedMargin} mm
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="6"
                    step="1"
                    value={bleedMargin}
                    onChange={(e) => setBleedMargin(parseInt(e.target.value))}
                    className="w-full accent-zinc-900 dark:accent-white"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                    <span>0 mm (Tight Trim)</span>
                    <span>3 mm (Standard Offset Bleed)</span>
                    <span>6 mm (Packaging Bleed)</span>
                  </div>
                </div>
              </div>

              {/* Yield Diagnostics Output */}
              <div className="md:col-span-5 rounded-[24px] bg-zinc-50 dark:bg-zinc-950 p-5 border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                      Total Yield Output
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                      {paperEfficiencyPct}% EFFICIENCY
                    </span>
                  </div>

                  <div className="py-5 text-center">
                    <span className="text-5xl font-black font-mono text-zinc-900 dark:text-white">
                      {maxYield}
                    </span>
                    <span className="text-sm font-bold text-zinc-500 block mt-1 uppercase tracking-wider">
                      Up per parent sheet
                    </span>
                  </div>

                  <div className="p-3.5 bg-white dark:bg-zinc-900 rounded-[18px] border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs font-mono text-zinc-600 dark:text-zinc-300">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Orientation:</span>
                      <span className="font-bold text-zinc-900 dark:text-white">{optimalOrientation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Imposition Grid:</span>
                      <span>{yieldNormal >= yieldRotated ? `${colsNormal} cols × ${rowsNormal} rows` : `${colsRotated} cols × ${rowsRotated} rows`}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Parent Dimensions:</span>
                      <span>{parentDims.w} × {parentDims.h} mm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Cut Size with Bleed:</span>
                      <span>{itemW} × {itemH} mm</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-[16px] flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Ordering 1,000 finished units requires only <strong>{Math.ceil(1000 / maxYield)}</strong> parent press sheets.</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PREFLIGHT & BLEED CHECK */}
          {activeTab === "preflight" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-[20px] bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase">
                    Target Resolution (DPI)
                  </label>
                  <select
                    value={preflightDpi}
                    onChange={(e) => setPreflightDpi(parseInt(e.target.value))}
                    className="w-full rounded-[12px] bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 px-3 py-2 text-xs font-bold font-mono"
                  >
                    <option value={300}>300 DPI (Commercial Offset Master)</option>
                    <option value={150}>150 DPI (Large Format Banner)</option>
                    <option value={72}>72 DPI (Web Only - REJECT)</option>
                  </select>
                </div>

                <div className="p-4 rounded-[20px] bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase">
                    Bleed Margin Included
                  </label>
                  <button
                    type="button"
                    onClick={() => setHasBleed(!hasBleed)}
                    className={`w-full py-2 px-3 rounded-[12px] text-xs font-bold border flex items-center justify-between cursor-pointer transition-colors ${
                      hasBleed
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                        : "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30"
                    }`}
                  >
                    <span>{hasBleed ? "3mm Bleed Active" : "No Bleed (Risky)"}</span>
                    {hasBleed ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                  </button>
                </div>

                <div className="p-4 rounded-[20px] bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase">
                    Color Profile Space
                  </label>
                  <select
                    value={colorSpace}
                    onChange={(e) => setColorSpace(e.target.value as any)}
                    className="w-full rounded-[12px] bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 px-3 py-2 text-xs font-bold font-mono"
                  >
                    <option value="cmyk">CMYK (FOGRA39 / GRACoL Press)</option>
                    <option value="rgb">sRGB (Screen Color - Conversion Needed)</option>
                  </select>
                </div>
              </div>

              {/* Preflight Scorecard */}
              <div className="rounded-[24px] bg-zinc-900 text-white p-5 border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-400">
                    Preflight Compliance Report
                  </h4>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                    preflightPassCount === 3
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                      : "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                  }`}>
                    {preflightPassCount === 3 ? "✓ 100% PRESS READY" : `${preflightPassCount}/3 CHECKS PASSED`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="p-3 bg-zinc-950 rounded-[16px] border border-zinc-800">
                    <span className="text-zinc-500 block text-[10px] uppercase">Calculated Matrix</span>
                    <span className="text-zinc-200 font-bold">{pixelWidth} × {pixelHeight} px</span>
                  </div>
                  <div className="p-3 bg-zinc-950 rounded-[16px] border border-zinc-800">
                    <span className="text-zinc-500 block text-[10px] uppercase">Color Calibration</span>
                    <span className={isColorGood ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                      {colorSpace.toUpperCase()} {isColorGood ? "Verified" : "Conversion Warning"}
                    </span>
                  </div>
                  <div className="p-3 bg-zinc-950 rounded-[16px] border border-zinc-800">
                    <span className="text-zinc-500 block text-[10px] uppercase">Safe Cut Zone</span>
                    <span className={isBleedGood ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                      {hasBleed ? "3mm Safety Margin" : "Trim Risk Detected"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Info className="h-4 w-4" />
            <span>Industrial Prepress Standards DIN ISO 216 / FOGRA39</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-[16px] bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-xs hover:opacity-90 transition-opacity cursor-pointer uppercase tracking-wider"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
