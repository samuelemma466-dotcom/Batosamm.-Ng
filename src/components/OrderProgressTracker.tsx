import React, { useState } from "react";
import { 
  CheckCircle2, Clock, Truck, ShieldCheck, UserCheck, 
  AlertCircle, FileText, Briefcase, GraduationCap, ChevronRight,
  ExternalLink, QrCode, Phone, Sparkles, ArrowUpRight
} from "lucide-react";
import { JobItem } from "../utils/localStorage";

interface OrderProgressTrackerProps {
  job: JobItem;
  onOpenReceipt?: (job: JobItem) => void;
}

export default function OrderProgressTracker({ job, onOpenReceipt }: OrderProgressTrackerProps) {
  const [showQr, setShowQr] = useState(false);

  // Determine active stage index (0 to 4)
  const getStageIndex = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s.includes("complete") || s.includes("pickup") || s.includes("ready") || s.includes("delivered")) {
      return 4;
    }
    if (s.includes("quality") || s.includes("inspect") || s.includes("finish")) {
      return 3;
    }
    if (s.includes("progress") || s.includes("process") || s.includes("work") || s.includes("filing") || s.includes("print")) {
      return 2;
    }
    if (s.includes("assign") || s.includes("review") || s.includes("desk")) {
      return 1;
    }
    return 0; // Logged / Received
  };

  const currentStage = getStageIndex(job.status);

  const stages = [
    {
      title: "Order Logged",
      desc: "Transferred to production database queue",
      eta: "Immediate",
    },
    {
      title: "Officer Assigned",
      desc: job.assignedTo ? `Desk Officer: ${job.assignedTo}` : "Assigned to fulfillment specialist",
      eta: "~15 mins",
    },
    {
      title: "In Production / Filing",
      desc: job.type === "CAC_REGISTRATION" ? "Legal dossier compilation at CAC portal" : "High-speed printing & calibration",
      eta: job.type === "CAC_REGISTRATION" ? "1-3 Business Days" : "1-3 Hours",
    },
    {
      title: "Quality Verification",
      desc: "Zero-defect audit & packaging check",
      eta: "~10 mins",
    },
    {
      title: "Ready for Collection / Dispatch",
      desc: "Available at desk or en route with courier",
      eta: "Ready Now",
    }
  ];

  const getServiceMeta = () => {
    switch (job.type) {
      case "CAC_REGISTRATION":
        return {
          icon: <Briefcase className="w-5 h-5 text-cyan-500" />,
          category: "Corporate Registration (CAC)",
          title: job.businessName || "CAC Filing Entry",
          detail: `Entity: ${job.entityType || "Business Name"} | Industry: ${job.industry || "Commercial"}`
        };
      case "ACADEMY_ENROLLMENT":
        return {
          icon: <GraduationCap className="w-5 h-5 text-purple-500" />,
          category: "Jovibe Tech Academy",
          title: job.fullName || "Student Dossier",
          detail: `Course: ${job.course || "Tech Track"} | Batch: ${job.preferredBatch || "Online/Physical"}`
        };
      case "PRINT_ORDER":
      default:
        return {
          icon: <FileText className="w-5 h-5 text-blue-500" />,
          category: "High-Volume Print Hub",
          title: job.fileName || "Print Execution Item",
          detail: `${job.pages || 1} Pages | ${job.colorMode || "Black & White"} | ${job.finishing || "Standard Trim"}`
        };
    }
  };

  const meta = getServiceMeta();

  return (
    <div className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8 transition-colors">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800/80 pb-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-200 dark:border-zinc-700/50">
            {meta.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                {meta.category}
              </span>
              <span className="font-mono text-[10px] font-bold text-zinc-400">
                REF: {job.id}
              </span>
            </div>
            <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-100 mt-1">
              {meta.title}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {meta.detail}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            onClick={() => setShowQr(!showQr)}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            title="Show Pickup QR Code"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Verification QR</span>
          </button>

          {onOpenReceipt && (
            <button
              onClick={() => onOpenReceipt(job)}
              className="px-4 py-2 rounded-xl bg-black dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Digital Receipt</span>
            </button>
          )}
        </div>
      </div>

      {/* QR Code Verification Modal Drop */}
      {showQr && (
        <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 justify-center sm:justify-start">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Express Desk Verification QR
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium max-w-sm">
              Present this encrypted code at BATO SAM Hub or to our dispatch courier for instant authentication.
            </p>
            <p className="font-mono text-[10px] text-zinc-400 pt-1">
              PAYMENT_HASH: {job.id}-AUTH-VERIFIED
            </p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-zinc-200 shadow-sm shrink-0">
            {/* Native SVG QR pattern approximation */}
            <div className="w-24 h-24 bg-neutral-900 text-white flex flex-col items-center justify-center p-2 rounded-lg text-center font-mono text-[8px] font-bold">
              <div className="grid grid-cols-5 gap-1 w-full h-full p-1 border border-white/20">
                <div className="bg-white rounded-xs col-span-2 row-span-2" />
                <div className="bg-white/40 rounded-xs" />
                <div className="bg-white rounded-xs col-span-2 row-span-2" />
                <div className="bg-white/60 rounded-xs" />
                <div className="bg-white/30 rounded-xs" />
                <div className="bg-white/80 rounded-xs" />
                <div className="bg-white/40 rounded-xs" />
                <div className="bg-white/90 rounded-xs" />
                <div className="bg-white rounded-xs col-span-2 row-span-2" />
                <div className="bg-white/50 rounded-xs" />
                <div className="bg-white/70 rounded-xs" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visual Stepper Progression Bar */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Live Execution Milestone
          </span>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            {stages[currentStage].title}
          </span>
        </div>

        {/* Stepper track */}
        <div className="relative">
          {/* Connecting background line */}
          <div className="absolute top-4 left-4 right-4 h-0.5 bg-zinc-200 dark:bg-zinc-800 hidden sm:block" />
          {/* Active filled line */}
          <div 
            className="absolute top-4 left-4 h-0.5 bg-black dark:bg-white hidden sm:block transition-all duration-700" 
            style={{ width: `${(currentStage / (stages.length - 1)) * 92}%` }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2">
            {stages.map((stage, idx) => {
              const isPast = idx < currentStage;
              const isCurrent = idx === currentStage;
              const isFuture = idx > currentStage;

              return (
                <div key={idx} className="flex sm:flex-col items-start sm:items-center text-left sm:text-center gap-3 sm:gap-2 relative">
                  
                  {/* Step Node Icon */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-all duration-300 font-mono text-xs font-black ${
                    isPast 
                      ? "bg-emerald-500 text-white shadow-sm" 
                      : isCurrent 
                        ? "bg-black dark:bg-white text-white dark:text-black ring-4 ring-zinc-200 dark:ring-zinc-800 shadow-md scale-110" 
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-200 dark:border-zinc-700"
                  }`}>
                    {isPast ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </div>

                  {/* Step Descriptions */}
                  <div className="space-y-0.5">
                    <h4 className={`text-xs font-black leading-tight ${
                      isCurrent 
                        ? "text-zinc-900 dark:text-zinc-100 font-black" 
                        : isPast 
                          ? "text-zinc-700 dark:text-zinc-300" 
                          : "text-zinc-400 dark:text-zinc-600"
                    }`}>
                      {stage.title}
                    </h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug font-medium line-clamp-2">
                      {stage.desc}
                    </p>
                    <span className="inline-block text-[9px] font-mono text-zinc-400 dark:text-zinc-500 font-bold uppercase pt-0.5">
                      ETA: {stage.eta}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Meta Footer Details */}
      <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-zinc-400" />
          <span>Created on: {new Date(job.timestamp).toLocaleString()}</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-bold text-zinc-900 dark:text-zinc-100">
            Total Value: ₦{Number(job.totalCost || 0).toLocaleString()}
          </span>
          <a
            href={`https://wa.me/2348030000000?text=Hello%20BATO%20SAM,%20I%20am%20inquiring%20about%20Order%20${job.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>Live Help Desk</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

    </div>
  );
}
