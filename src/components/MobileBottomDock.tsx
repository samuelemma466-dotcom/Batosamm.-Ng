import React, { useState } from "react";
import { 
  Home, Printer, Briefcase, GraduationCap, FolderOpen, 
  Search, Plus, Zap, User, Sparkles, X, FileText, 
  Calculator, PhoneCall, ArrowRight, ShieldCheck, QrCode
} from "lucide-react";
import { UserAccount } from "../utils/userSession";

interface MobileBottomDockProps {
  currentTab: string;
  onChangeTab: (tab: any) => void;
  currentUser: UserAccount | null;
  isAdmin: boolean;
  onOpenCommandPalette: () => void;
  onOpenNotifications: () => void;
}

export default function MobileBottomDock({
  currentTab,
  onChangeTab,
  currentUser,
  isAdmin,
  onOpenCommandPalette,
  onOpenNotifications
}: MobileBottomDockProps) {
  const [showActionDrawer, setShowActionDrawer] = useState(false);

  const handleTabClick = (tabId: string) => {
    onChangeTab(tabId as any);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(12);
      } catch (_) {}
    }
  };

  const navTabs = [
    { id: "home", label: "Hub", icon: <Home className="w-5 h-5" /> },
    { id: "printing", label: "Print", icon: <Printer className="w-5 h-5" /> },
    { id: "cac", label: "CAC", icon: <Briefcase className="w-5 h-5" /> },
    { id: "wallet", label: "Wallet", icon: <FolderOpen className="w-5 h-5" /> },
    { id: "profile", label: "Profile", icon: <User className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* 1. FLOATING BOTTOM APP DOCK (Mobile Only) */}
      <nav 
        id="mobile-app-dock"
        className="fixed bottom-3 left-3 right-3 z-50 md:hidden bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200/90 dark:border-zinc-800/90 rounded-3xl shadow-[0_12px_40px_-8px_rgba(0,0,0,0.18)] transition-all duration-300 px-3 py-2"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <div className="flex items-center justify-around relative">
          
          {/* First 2 tabs */}
          {navTabs.slice(0, 2).map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className="flex flex-col items-center justify-center py-1 px-3 rounded-2xl relative transition-all active:scale-90"
              >
                {isActive && (
                  <span className="absolute -top-1 w-6 h-1 rounded-full bg-black dark:bg-white animate-in fade-in zoom-in duration-200" />
                )}
                <div className={`transition-all duration-200 ${
                  isActive ? "text-black dark:text-white scale-110" : "text-zinc-400 dark:text-zinc-500"
                }`}>
                  {tab.icon}
                </div>
                <span className={`text-[9px] font-black uppercase tracking-wider mt-1 transition-colors ${
                  isActive ? "text-black dark:text-white" : "text-zinc-400 dark:text-zinc-500"
                }`}>
                  {tab.label}
                </span>
              </button>
            );
          })}

          {/* Center Quick Action Floating Trigger */}
          <button
            onClick={() => {
              setShowActionDrawer(true);
              if (typeof navigator !== "undefined" && "vibrate" in navigator) {
                try { navigator.vibrate(20); } catch (_) {}
              }
            }}
            className="flex items-center justify-center w-12 h-12 rounded-2xl bg-black dark:bg-white text-white dark:text-black shadow-lg shadow-black/20 dark:shadow-white/10 hover:scale-105 active:scale-90 transition-all -translate-y-2 cursor-pointer border-2 border-white dark:border-zinc-900"
            title="Quick App Actions"
          >
            <Zap className="w-5 h-5 fill-current" />
          </button>

          {/* Remaining 3 tabs */}
          {navTabs.slice(2).map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className="flex flex-col items-center justify-center py-1 px-3 rounded-2xl relative transition-all active:scale-90"
              >
                {isActive && (
                  <span className="absolute -top-1 w-6 h-1 rounded-full bg-black dark:bg-white animate-in fade-in zoom-in duration-200" />
                )}
                <div className={`transition-all duration-200 ${
                  isActive ? "text-black dark:text-white scale-110" : "text-zinc-400 dark:text-zinc-500"
                }`}>
                  {tab.icon}
                </div>
                <span className={`text-[9px] font-black uppercase tracking-wider mt-1 transition-colors ${
                  isActive ? "text-black dark:text-white" : "text-zinc-400 dark:text-zinc-500"
                }`}>
                  {tab.label}
                </span>
              </button>
            );
          })}

        </div>
      </nav>

      {/* 2. SWIPEABLE / SLIDE-UP NATIVE ACTION DRAWER */}
      {showActionDrawer && (
        <div 
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-xs md:hidden animate-in fade-in duration-200"
          onClick={() => setShowActionDrawer(false)}
        >
          <div 
            className="w-full bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 rounded-t-[36px] p-6 pb-12 shadow-2xl space-y-6 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Sheet Drag Pill */}
            <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto" />

            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                  Quick Actions Suite
                </span>
                <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-100">
                  BATO SAM Express Hub
                </h3>
              </div>
              <button
                onClick={() => setShowActionDrawer(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action Grid */}
            <div className="grid grid-cols-2 gap-3">
              
              <button
                onClick={() => {
                  onChangeTab("printing");
                  setShowActionDrawer(false);
                }}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex flex-col items-start gap-2 text-left active:scale-98 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-500 text-white flex items-center justify-center shadow-xs">
                  <Printer className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">
                    New Print Order
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                    A4, Spiral, Hardcover
                  </p>
                </div>
              </button>

              <button
                onClick={() => {
                  onChangeTab("cac");
                  setShowActionDrawer(false);
                }}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex flex-col items-start gap-2 text-left active:scale-98 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-cyan-500 text-white flex items-center justify-center shadow-xs">
                  <Briefcase className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">
                    File CAC Entity
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                    Legal business dossier
                  </p>
                </div>
              </button>

              <button
                onClick={() => {
                  onChangeTab("track");
                  setShowActionDrawer(false);
                }}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex flex-col items-start gap-2 text-left active:scale-98 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                  <Zap className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">
                    Track Live Job
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                    Check turnaround & stage
                  </p>
                </div>
              </button>

              <button
                onClick={() => {
                  onChangeTab("wallet");
                  setShowActionDrawer(false);
                }}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex flex-col items-start gap-2 text-left active:scale-98 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                  <FolderOpen className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">
                    Receipt Wallet
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                    Passes & invoices
                  </p>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowActionDrawer(false);
                  onOpenCommandPalette();
                }}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex flex-col items-start gap-2 text-left active:scale-98 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-500 text-white flex items-center justify-center shadow-xs">
                  <Search className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">
                    Spotlight Search
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                    Instant command lookup
                  </p>
                </div>
              </button>

              <button
                onClick={() => {
                  onChangeTab("academy");
                  setShowActionDrawer(false);
                }}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex flex-col items-start gap-2 text-left active:scale-98 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-xs">
                  <GraduationCap className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">
                    Jovibe Academy
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                    Coding & Tech courses
                  </p>
                </div>
              </button>

            </div>

            {/* Quick Contact Desk */}
            <a
              href="https://wa.me/2348030000000?text=Hello%20BATO%20SAM%20Desk,%20I%20need%20immediate%20assistance"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Contact Live Customer Desk</span>
            </a>

          </div>
        </div>
      )}
    </>
  );
}
