import React, { useState, useEffect, useRef } from "react";
import { 
  Search, Printer, Briefcase, GraduationCap, FolderOpen, 
  User, Moon, Sun, ArrowRight, FileText, QrCode, Zap,
  CheckCircle2, Compass, ShieldCheck, Sparkles, X, Calculator
} from "lucide-react";
import { getStoredJobs, JobItem } from "../utils/localStorage";
import { UserAccount } from "../utils/userSession";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onChangeTab: (tab: any) => void;
  currentUser: UserAccount | null;
  onToggleTheme: () => void;
  theme: "light" | "dark";
  onOpenInvoice?: () => void;
  onOpenVerification?: () => void;
  onOpenProof?: () => void;
  onOpenPrepress?: () => void;
  onOpenSignOff?: () => void;
  onOpenLegal?: (tab: "terms" | "privacy") => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  onChangeTab,
  currentUser,
  onToggleTheme,
  theme,
  onOpenInvoice,
  onOpenVerification,
  onOpenProof,
  onOpenPrepress,
  onOpenSignOff,
  onOpenLegal
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [recentJobs, setRecentJobs] = useState<JobItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      const jobs = getStoredJobs();
      setRecentJobs(jobs.slice(0, 5));
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open
          window.dispatchEvent(new Event("bato_open_command_palette"));
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickNav = [
    { id: "home", label: "Dashboard / Services", icon: <Compass className="w-4 h-4 text-blue-500" />, section: "Navigation", type: "nav" },
    { id: "printing", label: "Print & Binding Hub", icon: <Printer className="w-4 h-4 text-indigo-500" />, section: "Navigation", type: "nav" },
    { id: "cac", label: "CAC Corporate Registrations", icon: <Briefcase className="w-4 h-4 text-cyan-500" />, section: "Navigation", type: "nav" },
    { id: "academy", label: "Jovibe Tech Academy", icon: <GraduationCap className="w-4 h-4 text-purple-500" />, section: "Navigation", type: "nav" },
    { id: "wallet", label: "Digital Document Wallet", icon: <FolderOpen className="w-4 h-4 text-amber-500" />, section: "Features", type: "nav" },
    { id: "branding", label: "AI Brand Identity & Name Generator", icon: <Sparkles className="w-4 h-4 text-pink-500" />, section: "Features", type: "nav" },
    { id: "track", label: "Track Active Order Status", icon: <Zap className="w-4 h-4 text-emerald-500" />, section: "Features", type: "nav" },
    { id: "invoice_tool", label: "Tax Invoice & Quotation Studio", icon: <FileText className="w-4 h-4 text-amber-500" />, section: "Enterprise Tool", type: "action", action: onOpenInvoice },
    { id: "proof_tool", label: "3D Print Proof & Texture Simulator", icon: <Sparkles className="w-4 h-4 text-blue-500" />, section: "Enterprise Tool", type: "action", action: onOpenProof },
    { id: "verify_tool", label: "Digital Certificate & Authenticator", icon: <ShieldCheck className="w-4 h-4 text-emerald-500" />, section: "Enterprise Tool", type: "action", action: onOpenVerification },
    { id: "prepress_tool", label: "Prepress Caliper & Sheet Yield Studio", icon: <Calculator className="w-4 h-4 text-indigo-500" />, section: "Enterprise Tool", type: "action", action: onOpenPrepress },
    { id: "signoff_tool", label: "Client Proof Sign-Off & E-Signature Pad", icon: <CheckCircle2 className="w-4 h-4 text-purple-500" />, section: "Enterprise Tool", type: "action", action: onOpenSignOff },
    ...(onOpenLegal ? [
      { id: "terms_tool", label: "Terms & Conditions of Service", icon: <FileText className="w-4 h-4 text-zinc-400" />, section: "Legal & Compliance", type: "action", action: () => onOpenLegal("terms") },
      { id: "privacy_tool", label: "Privacy Policy & NDPR Compliance", icon: <ShieldCheck className="w-4 h-4 text-emerald-500" />, section: "Legal & Compliance", type: "action", action: () => onOpenLegal("privacy") }
    ] : [])
  ];

  const filteredNav = quickNav.filter(item => 
    !query.trim() || item.label.toLowerCase().includes(query.toLowerCase())
  );

  const getJobName = (job: JobItem) => {
    if (job.type === "PRINT_ORDER") return job.fileName || "Print Job";
    if (job.type === "CAC_REGISTRATION") return job.businessName || "CAC Registration";
    if (job.type === "ACADEMY_ENROLLMENT") return job.fullName || `Student (${job.course})`;
    return `Order #${(job as any).id}`;
  };

  const filteredJobs = recentJobs.filter(job => {
    if (!query.trim()) return false;
    const q = query.toLowerCase();
    const name = getJobName(job).toLowerCase();
    return (
      (job.id || "").toLowerCase().includes(q) ||
      name.includes(q)
    );
  });

  const handleSelectItem = (item: any) => {
    if (item.type === "action" && item.action) {
      item.action();
      onClose();
    } else {
      onChangeTab(item.id as any);
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[999] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="p-4 sm:p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command, tool, or Order ID (e.g. 'Print', 'CAC', 'BS-101')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 outline-none"
          />
          {query ? (
            <button 
              onClick={() => setQuery("")}
              className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
              ESC to close
            </kbd>
          )}
        </div>

        {/* Search results body */}
        <div className="overflow-y-auto p-3 sm:p-4 space-y-4">
          
          {/* Matched Orders */}
          {filteredJobs.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 px-3">
                Matching Orders & Documents
              </span>
              <div className="space-y-1">
                {filteredJobs.map((job) => (
                  <button
                    key={job.id}
                    onClick={() => {
                      onChangeTab("track");
                      onClose();
                    }}
                    className="w-full p-3 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-mono text-xs font-bold">
                        #
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-black dark:group-hover:text-white">
                          {getJobName(job)}
                        </h4>
                        <span className="text-[10px] font-mono text-zinc-400">
                          {job.id} • {job.status || "Received"}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Navigations */}
          {filteredNav.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 px-3">
                Platform Sections & Features
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {filteredNav.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    className="p-3 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 flex items-center justify-between text-left transition-all cursor-pointer group border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-black dark:group-hover:text-white">
                          {item.label}
                        </h4>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          Jump to {item.section}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* System toggles */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between px-3 text-xs">
            <button
              onClick={onToggleTheme}
              className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer font-bold"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              <span>Toggle {theme === "dark" ? "Light" : "Dark"} Mode</span>
            </button>

            <span className="text-[10px] font-mono text-zinc-400">
              BATO SAM Core v3.0
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
