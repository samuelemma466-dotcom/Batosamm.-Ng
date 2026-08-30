import React, { useState } from "react";
import { 
  ShieldCheck, Phone, Award, Home, Printer, Briefcase, 
  GraduationCap, FolderOpen, HelpCircle, Clock, User, 
  Sun, Moon, LogIn, Search, Bell, Zap 
} from "lucide-react";
import BatoLogo from "./BatoLogo";
import { UserAccount } from "../utils/userSession";

interface NavbarProps {
  currentTab: "home" | "printing" | "cac" | "academy" | "wallet" | "dashboard" | "track" | "profile";
  onChangeTab: (tab: "home" | "printing" | "cac" | "academy" | "wallet" | "dashboard" | "track" | "profile") => void;
  isAdmin: boolean;
  onLogoutAdmin: () => void;
  onLogoTripleClick: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  currentUser: UserAccount | null;
  onOpenSidebar: () => void;
  onOpenLoginModal: () => void;
  onOpenCommandPalette?: () => void;
  onOpenNotifications?: () => void;
}

export default function Navbar({ 
  currentTab, 
  onChangeTab, 
  isAdmin, 
  onLogoutAdmin, 
  onLogoTripleClick, 
  theme, 
  onToggleTheme,
  currentUser,
  onOpenSidebar,
  onOpenLoginModal,
  onOpenCommandPalette,
  onOpenNotifications
}: NavbarProps) {
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);

  const handleLogoClick = () => {
    const currentTime = Date.now();
    if (currentTime - lastClickTime < 500) {
      const nextCount = clickCount + 1;
      setClickCount(nextCount);
      if (nextCount === 3) {
        setClickCount(0);
        onLogoTripleClick();
      }
    } else {
      setClickCount(1);
    }
    setLastClickTime(currentTime);
    onChangeTab("home");
  };

  const navItems = [
    { id: "home", label: "Dashboard", icon: <Home className="h-4 w-4" /> },
    { id: "printing", label: "Printing", icon: <Printer className="h-4 w-4" /> },
    { id: "cac", label: "CAC", icon: <Briefcase className="h-4 w-4" /> },
    { id: "academy", label: "Academy", icon: <GraduationCap className="h-4 w-4" /> },
    { id: "wallet", label: "Wallet", icon: <FolderOpen className="h-4 w-4" /> },
    ...(isAdmin ? [{ id: "dashboard", label: "Admin Vault", icon: <ShieldCheck className="h-4 w-4" /> }] : [])
  ] as const;

  return (
    <>
      {/* 1. DESKTOP HEADER (Fixed top on medium/large screens) */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200 dark:border-zinc-900 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md text-[#1A1A1A] dark:text-zinc-100 hidden md:block transition-colors duration-300">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          
          {/* Logo Brand with Secret Triple-Click Trigger */}
          <div 
            onClick={handleLogoClick} 
            className="flex cursor-pointer items-center gap-3 transition-all hover:scale-[1.01] select-none"
            title="BATO SAM. NG"
          >
            <BatoLogo size={42} animate={false} monochrome={true} />
            <div>
              <span className="font-sans text-lg font-black tracking-tight text-[#1A1A1A] dark:text-zinc-100 block">
                {currentTab === "academy" ? (
                  <>JOVIBE <span className="text-zinc-800 dark:text-zinc-200">CODE</span></>
                ) : (
                  <>BATO SAM<span className="text-zinc-500 dark:text-zinc-400">. NG</span></>
                )}
              </span>
              <span className="block font-mono text-[8px] font-bold tracking-widest uppercase -mt-1 text-zinc-500 dark:text-zinc-400">
                {currentTab === "academy" ? "SPONSORED BY BATOSAM NIG." : "DIGITAL EXCELLENCE. DELIVERED DAILY."}
              </span>
            </div>
          </div>

          {/* Desktop Nav Items - Only show if user is logged in */}
          {currentUser && (
            <nav className="flex items-center gap-6 lg:gap-8 text-xs font-black uppercase tracking-widest">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onChangeTab(item.id as any)}
                  className={`hover:text-black dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 py-2 border-b-2 ${
                    currentTab === item.id 
                      ? "text-black dark:text-white border-black dark:border-white" 
                      : "border-transparent text-zinc-400 dark:text-zinc-500"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          )}

          {/* Quick Search, Notifications, Action Button & Theme Toggle */}
          <div className="flex items-center gap-3">
            
            {/* Quick Spotlight Search Trigger */}
            <button
              onClick={onOpenCommandPalette}
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-500 dark:text-zinc-400 text-xs font-semibold transition-all cursor-pointer shadow-xs"
              title="Open Spotlight Search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search...</span>
              <kbd className="font-mono text-[9px] bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-600 dark:text-zinc-400 font-bold">
                ⌘K
              </kbd>
            </button>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
              title="View Activity & Notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle Theme"
            >
              {theme === "dark" ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {currentUser ? (
              <button
                id="navbar-user-avatar"
                onClick={onOpenSidebar}
                className="h-10 w-10 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center overflow-hidden cursor-pointer hover:ring-2 hover:ring-zinc-400 dark:hover:ring-zinc-600 transition-all shadow-sm"
                title="Open Client Panel"
              >
                {currentUser.avatarUrl ? (
                  <img 
                    src={currentUser.avatarUrl} 
                    alt={currentUser.fullName} 
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User className="h-5 w-5 text-zinc-500" />
                )}
              </button>
            ) : (
              <button
                onClick={onOpenLoginModal}
                className="flex items-center gap-1.5 rounded-xl bg-black dark:bg-white px-5 py-2.5 text-xs font-black uppercase tracking-widest text-white dark:text-zinc-950 shadow-md hover:scale-[1.02] transition-all cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                <span>Portal Sign In</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* 2. MOBILE TOP BAR (Fixed on top for brand recognition) */}
      <div className="sticky top-0 z-40 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-[#1A1A1A] dark:text-zinc-100 px-4 py-3 flex items-center justify-between md:hidden select-none transition-colors duration-300">
        <div 
          onClick={handleLogoClick}
          className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-all"
        >
          <BatoLogo size={32} animate={false} monochrome={true} />
          <div>
            <span className="font-sans text-xs font-black tracking-wider text-[#1A1A1A] dark:text-zinc-100 block">
              {currentTab === "academy" ? "JOVIBE CODE" : "BATO SAM. NG"}
            </span>
            <span className="block font-mono text-[7px] font-bold text-zinc-400 dark:text-zinc-500 tracking-wider uppercase -mt-0.5">
              {currentTab === "academy" ? "SPONSORED BY BATOSAM" : "DIGITAL HUB"}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Quick Search */}
          <button
            onClick={onOpenCommandPalette}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
            title="Search"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Activity Alerts */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
            title="Activity Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer flex items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {currentUser ? (
            <button
              onClick={onOpenSidebar}
              className="h-8.5 w-8.5 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center overflow-hidden cursor-pointer"
            >
              {currentUser.avatarUrl ? (
                <img 
                  src={currentUser.avatarUrl} 
                  alt={currentUser.fullName} 
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="h-4.5 w-4.5 text-zinc-500" />
              )}
            </button>
          ) : (
            <button
              onClick={onOpenLoginModal}
              className="p-2 rounded-xl bg-black dark:bg-white text-white dark:text-zinc-950 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
