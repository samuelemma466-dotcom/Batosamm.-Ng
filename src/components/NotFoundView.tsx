import React from "react";
import { Compass, Home, Printer, Briefcase, GraduationCap, Zap, ArrowLeft, Search, ChevronRight, Phone } from "lucide-react";
import BatoLogo from "./BatoLogo";

interface NotFoundViewProps {
  onNavigateHome: () => void;
  onNavigateTab: (tab: "home" | "printing" | "cac" | "academy" | "track") => void;
  onOpenSearch?: () => void;
}

export default function NotFoundView({ onNavigateHome, onNavigateTab, onOpenSearch }: NotFoundViewProps) {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center px-6 py-16 text-center max-w-2xl mx-auto font-sans">
      {/* Visual Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-mono font-medium text-zinc-500 mb-6">
        <button 
          onClick={onNavigateHome}
          className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3 h-3 text-zinc-400" />
        <span className="text-zinc-900 dark:text-white font-semibold">404 Page Not Found</span>
      </nav>

      <div className="p-4 rounded-3xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 mb-6 shadow-sm">
        <BatoLogo size={56} animate={false} monochrome={true} />
      </div>

      <span className="font-mono text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">
        Error 404 // Route Not Found
      </span>

      <h1 className="text-2xl sm:text-4xl font-black text-zinc-900 dark:text-white tracking-tight uppercase mb-3">
        Looking for a Digital Service?
      </h1>

      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md mx-auto mb-8">
        The link or view you attempted to access doesn't exist on the Bato Sam Digital Hub platform. Use the direct links below to reach our core portals.
      </p>

      {/* Action shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md mb-8">
        <button
          onClick={() => onNavigateTab("home")}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-left transition-all cursor-pointer shadow-sm group"
        >
          <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 group-hover:bg-zinc-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-zinc-900 transition-colors">
            <Home className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white block">Home Portal</span>
            <span className="text-[10px] text-zinc-400 block">Main dashboard & overview</span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("printing")}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-left transition-all cursor-pointer shadow-sm group"
        >
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <Printer className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white block">Digital Print Hub</span>
            <span className="text-[10px] text-zinc-400 block">Instant pricing & bindery</span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("cac")}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-left transition-all cursor-pointer shadow-sm group"
        >
          <div className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-600 group-hover:text-white transition-colors">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white block">CAC Registrations</span>
            <span className="text-[10px] text-zinc-400 block">Business name & company filings</span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab("academy")}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-left transition-all cursor-pointer shadow-sm group"
        >
          <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white block">Jovibe Tech Academy</span>
            <span className="text-[10px] text-zinc-400 block">Tuition-free software training</span>
          </div>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Homepage</span>
        </button>

        {onOpenSearch && (
          <button
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border border-zinc-200 dark:border-zinc-700"
          >
            <Search className="w-4 h-4" />
            <span>Search System (⌘K)</span>
          </button>
        )}
      </div>

      {/* Direct Contact assistance */}
      <div className="text-xs text-zinc-500 flex items-center justify-center gap-3 flex-wrap">
        <span>Need urgent help?</span>
        <a href="tel:+2349043017213" className="inline-flex items-center gap-1 font-mono font-bold text-zinc-800 dark:text-zinc-200 hover:underline">
          <Phone className="w-3 h-3" />
          +234 904 301 7213
        </a>
        <span>or</span>
        <a href="https://wa.me/2349043017213" target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
          Chat on WhatsApp
        </a>
      </div>
    </div>
  );
}
