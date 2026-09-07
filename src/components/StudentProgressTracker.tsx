import React, { useState, useEffect } from "react";
import { 
  GraduationCap, 
  CheckCircle2, 
  Clock, 
  Award, 
  BookOpen, 
  Lock, 
  Sparkles, 
  BarChart3, 
  ShieldCheck, 
  Download, 
  ExternalLink, 
  ChevronRight, 
  RefreshCw, 
  CreditCard,
  FileCheck,
  User,
  Calendar,
  AlertCircle,
  Share2,
  Check,
  Printer
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getCurrentUser } from "../utils/userSession";

export interface CourseModule {
  id: string;
  code: string;
  title: string;
  description: string;
  duration: string;
  skills: string[];
  projectTask: string;
}

export interface CourseTrack {
  id: string;
  name: string;
  code: string;
  certTitle: string;
  modules: CourseModule[];
}

const ACADEMY_TRACKS: CourseTrack[] = [
  {
    id: "ai_vibe",
    name: "AI Prompt & Vibe Coding",
    code: "JVC-AIVC",
    certTitle: "Certified Specialist in AI Prompt Engineering & Vibe Coding",
    modules: [
      {
        id: "aivc-1",
        code: "AIVC-101",
        title: "System Instruction Architecture & Context Window Engineering",
        description: "Formulate precise system personas, set output constraints, configure multi-shot prompt contexts, and optimize token windows.",
        duration: "4 Hours (2 Sessions)",
        skills: ["System Prompts", "Context Caching", "Persona Design"],
        projectTask: "Design an AI Concierge System Prompt for a Digital Enterprise."
      },
      {
        id: "aivc-2",
        code: "AIVC-102",
        title: "Vibe Coding & Rapid Prototype Generation",
        description: "Generate full-stack React components, handle state, apply tailwind styles, and iterate rapidly with AI coding tools.",
        duration: "6 Hours (3 Sessions)",
        skills: ["React 18", "Tailwind CSS", "Vite Architecture"],
        projectTask: "Build an interactive student analytics dashboard using Vibe Coding."
      },
      {
        id: "aivc-3",
        code: "AIVC-103",
        title: "API Proxy Security & Express Endpoint Orchestration",
        description: "Proxy LLM calls through server-side Express routes to safeguard API keys and handle structured JSON outputs.",
        duration: "6 Hours (3 Sessions)",
        skills: ["Express.js", "Server Security", "REST Endpoints"],
        projectTask: "Construct a secure server-side API proxy route for Gemini models."
      },
      {
        id: "aivc-4",
        code: "AIVC-104",
        title: "Production Deployment & Continuous Integration",
        description: "Package web applications into Cloud Run containers, configure environment variables, and run production builds.",
        duration: "4 Hours (2 Sessions)",
        skills: ["Cloud Run", "Docker Builds", "Deployment"],
        projectTask: "Deploy a live full-stack applet with domain routing."
      }
    ]
  },
  {
    id: "fullstack_web",
    name: "Fullstack Web & App Development",
    code: "JVC-FSWD",
    certTitle: "Professional Fullstack Web Application Developer",
    modules: [
      {
        id: "fswd-1",
        code: "FSWD-101",
        title: "Modern TypeScript & Component Architecture",
        description: "Master strongly-typed React interfaces, hooks, state management, and modular folder structures.",
        duration: "6 Hours (3 Sessions)",
        skills: ["TypeScript", "JSX/TSX", "React Hooks"],
        projectTask: "Create a modular shopping portal with reactive cart state."
      },
      {
        id: "fswd-2",
        code: "FSWD-202",
        title: "Server Endpoints & Node.js Middleware",
        description: "Build Express APIs, implement request validation, file upload handling, and error handling middleware.",
        duration: "6 Hours (3 Sessions)",
        skills: ["Node.js", "Express API", "File Streaming"],
        projectTask: "Build a document processing server endpoint."
      },
      {
        id: "fswd-3",
        code: "FSWD-303",
        title: "Database Persistence & Real-Time Sync",
        description: "Connect Supabase / PostgreSQL databases, write SQL/ORM queries, and implement real-time subscriptions.",
        duration: "6 Hours (3 Sessions)",
        skills: ["Supabase", "PostgreSQL", "Real-Time Sync"],
        projectTask: "Implement real-time order tracking with Supabase."
      },
      {
        id: "fswd-4",
        code: "FSWD-404",
        title: "Authentication & OAuth Integrations",
        description: "Configure Google Firebase Auth, OAuth 2.0 flows, protected routes, and user session persistence.",
        duration: "4 Hours (2 Sessions)",
        skills: ["Firebase Auth", "OAuth 2.0", "Session Security"],
        projectTask: "Implement multi-provider user authentication."
      }
    ]
  },
  {
    id: "graphic_design",
    name: "Graphic Design & UI Geometry",
    code: "JVC-GDUG",
    certTitle: "Certified Technical Graphic & Brand Design Specialist",
    modules: [
      {
        id: "gdug-1",
        code: "GDUG-101",
        title: "Color Theory & Optical Typography Pairings",
        description: "Master high-contrast color palettes, mathematical scale ratios, and optical line-height balances.",
        duration: "4 Hours (2 Sessions)",
        skills: ["Color Science", "Typography", "Visual Hierarchy"],
        projectTask: "Design a luxury brand color guide and typography scale."
      },
      {
        id: "gdug-2",
        code: "GDUG-202",
        title: "Vector Shield Geometry & Brand Identity",
        description: "Construct interlocking logo shields, vector badges, and trademark-grade brand symbols.",
        duration: "6 Hours (3 Sessions)",
        skills: ["Vector Graphics", "Logo Geometry", "Brand Mark"],
        projectTask: "Design an official corporate emblem and seal."
      },
      {
        id: "gdug-3",
        code: "GDUG-303",
        title: "Print CMYK Standards & Hardcover Mockups",
        description: "Prepare documents for high-speed digital offset printing, gold-foil stamping, and bleed margins.",
        duration: "4 Hours (2 Sessions)",
        skills: ["CMYK Offset", "Gold Foil Specs", "Print Prep"],
        projectTask: "Prepare a 300 DPI hardcover book jacket print file."
      }
    ]
  },
  {
    id: "cbt_practice",
    name: "CBT Practice & Exam Analytics",
    code: "JVC-CBTA",
    certTitle: "Certified Computer-Based Test & Digital Exam Proficiency Specialist",
    modules: [
      {
        id: "cbta-1",
        code: "CBTA-101",
        title: "Computerized Exam Interface Navigation",
        description: "Master timer management, question flagging, review queues, and rapid response entry techniques.",
        duration: "3 Hours (1 Session)",
        skills: ["Exam Strategy", "CBT UI", "Time Management"],
        projectTask: "Complete a timed 50-question simulation with zero dropouts."
      },
      {
        id: "cbta-2",
        code: "CBTA-202",
        title: "Performance Analytics & Score Optimization",
        description: "Analyze accuracy vectors, identify subject weaknesses, and optimize speed-to-accuracy ratios.",
        duration: "3 Hours (1 Session)",
        skills: ["Data Analytics", "Score Tracking", "Test Strategy"],
        projectTask: "Achieve 85%+ score in the advanced technical simulation."
      }
    ]
  }
];

export function StudentProgressTracker() {
  const [activeTrackId, setActiveTrackId] = useState<string>("ai_vibe");
  const [completedModules, setCompletedModules] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("jovibe_student_modules");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Could not load student module progress from storage:", e);
    }
    return {};
  });

  const [studentName, setStudentName] = useState(() => {
    const user = getCurrentUser();
    return user?.fullName || "Student Learner";
  });
  const [studentId, setStudentId] = useState(() => {
    const user = getCurrentUser();
    if (user && user.email) {
      const hashNum = Math.abs(user.email.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0));
      return `JVC-STU-${hashNum}`;
    }
    return "JVC-STU-ENROLLED";
  });
  const [activeTab, setActiveTab] = useState<"roadmap" | "certifications" | "log">("roadmap");
  const [showCertModal, setShowCertModal] = useState(false);
  const [certPaid, setCertPaid] = useState<boolean>(() => {
    try {
      return localStorage.getItem("jovibe_cert_paid_ai_vibe") === "true";
    } catch {
      return false;
    }
  });
  const [noticeMessage, setNoticeMessage] = useState("");

  useEffect(() => {
    const user = getCurrentUser();
    if (user && user.fullName) {
      setStudentName(user.fullName);
      const hashNum = Math.abs(user.email ? user.email.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) : 8042);
      setStudentId(`JVC-STU-${hashNum}`);
    }
  }, []);

  // Save progress changes
  const toggleModuleCompletion = (moduleId: string) => {
    const nextState = {
      ...completedModules,
      [moduleId]: !completedModules[moduleId],
    };
    setCompletedModules(nextState);
    try {
      localStorage.setItem("jovibe_student_modules", JSON.stringify(nextState));
    } catch (e) {
      console.error("Failed to save student progress:", e);
    }

    const isNowDone = nextState[moduleId];
    setNoticeMessage(isNowDone ? "Module marked as completed!" : "Module status updated to pending.");
    setTimeout(() => setNoticeMessage(""), 3000);
  };

  const activeTrack = ACADEMY_TRACKS.find((t) => t.id === activeTrackId) || ACADEMY_TRACKS[0];

  // Calculate stats for current track
  const currentTrackTotal = activeTrack.modules.length;
  const currentTrackCompleted = activeTrack.modules.filter((m) => completedModules[m.id]).length;
  const currentTrackPercent = Math.round((currentTrackCompleted / currentTrackTotal) * 100);

  // Overall statistics across all academy tracks
  const allModules = ACADEMY_TRACKS.flatMap((t) => t.modules);
  const totalAllModules = allModules.length;
  const totalCompletedModules = allModules.filter((m) => completedModules[m.id]).length;
  const overallPercent = Math.round((totalCompletedModules / totalAllModules) * 100);

  const certVerificationCode = `JVC-CERT-2026-${activeTrack.code}-${studentId.split("-").pop()}`;

  return (
    <div className="w-full bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-lg relative overflow-hidden transition-all duration-300">
      
      {/* Background Decorative Accents */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF37]/5 dark:bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header Banner: Student Profile & Master Progress Gauge */}
      <div className="relative z-10 border-b border-zinc-200 dark:border-zinc-800 pb-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* Left: Student Identity */}
          <div className="flex items-start gap-4">
            <div className="relative shrink-0">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#D4AF37] to-amber-600 p-0.5 shadow-md">
                <div className="h-full w-full rounded-[14px] bg-slate-950 flex items-center justify-center text-white">
                  <GraduationCap className="h-8 w-8 text-[#D4AF37]" />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white text-[9px] font-black border-2 border-white dark:border-zinc-900 shadow-sm" title="Active Academy Student">
                ✓
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                  Jovibe Code Tech Academy
                </span>
                <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
                  ID: <strong className="text-zinc-700 dark:text-zinc-300">{studentId}</strong>
                </span>
              </div>

              <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">
                {studentName}
              </h3>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium flex items-center gap-2 mt-0.5">
                <span>Tuition-Free Cohort Candidate</span>
                <span>•</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">₦200 Maintenance Fee Up to Date</span>
              </p>
            </div>
          </div>

          {/* Right: Master Progress Metrics */}
          <div className="bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-5 shrink-0 shadow-inner">
            <div className="flex flex-col items-center sm:items-start">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                Overall Academy Completion
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-zinc-900 dark:text-white font-mono">
                  {overallPercent}%
                </span>
                <span className="text-[11px] font-bold text-amber-600 dark:text-[#D4AF37]">
                  ({totalCompletedModules}/{totalAllModules} Modules)
                </span>
              </div>
            </div>

            {/* Visual Circular Gauge / Progress Bar */}
            <div className="w-full sm:w-36">
              <div className="h-2.5 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-300 dark:border-zinc-700">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-amber-500 rounded-full shadow-sm"
                />
              </div>
              <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 text-center sm:text-right block mt-1">
                {overallPercent >= 100 ? "Ready for Graduation 🎉" : "Active Learning Pace"}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Navigation View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-6">
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveTab("roadmap")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "roadmap"
                ? "bg-[#D4AF37] text-slate-950 font-black shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Course Modules Roadmap</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("certifications")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer relative ${
              activeTab === "certifications"
                ? "bg-[#D4AF37] text-slate-950 font-black shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>Certifications & Badges</span>
            {currentTrackPercent === 100 && (
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping absolute top-1 right-1" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("log")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "log"
                ? "bg-[#D4AF37] text-slate-950 font-black shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Lab Attendance & Fees Log</span>
          </button>
        </div>

        {noticeMessage && (
          <span className="text-xs font-bold text-amber-600 dark:text-yellow-400 animate-fade-in">
            {noticeMessage}
          </span>
        )}
      </div>

      {/* TAB CONTENT 1: MODULE ROADMAP */}
      {activeTab === "roadmap" && (
        <div className="space-y-6">
          
          {/* Track Selector Bar */}
          <div>
            <label className="block text-[10px] font-mono font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2.5">
              Select Enrolled Track Curriculum:
            </label>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {ACADEMY_TRACKS.map((track) => {
                const trackDone = track.modules.filter((m) => completedModules[m.id]).length;
                const trackPct = Math.round((trackDone / track.modules.length) * 100);
                const isSelected = track.id === activeTrackId;

                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setActiveTrackId(track.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? "bg-[#D4AF37]/10 dark:bg-[#D4AF37]/15 border-[#D4AF37] text-zinc-900 dark:text-white shadow-md"
                        : "bg-zinc-50 dark:bg-zinc-950/50 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-[#D4AF37]">
                        {track.code}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        trackPct === 100 
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20" 
                          : "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                      }`}>
                        {trackPct}%
                      </span>
                    </div>

                    <h4 className="text-xs font-black uppercase tracking-wide mt-1.5 line-clamp-1">
                      {track.name}
                    </h4>

                    {/* Progress Fill */}
                    <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1 rounded-full mt-2 overflow-hidden">
                      <div 
                        className="bg-[#D4AF37] h-full transition-all duration-500" 
                        style={{ width: `${trackPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Track Progress Header */}
          <div className="bg-gradient-to-r from-zinc-900 via-slate-900 to-zinc-900 text-white rounded-2xl p-5 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
            <div>
              <span className="text-[9px] font-mono font-bold text-[#D4AF37] uppercase tracking-widest block">
                Active Track Details
              </span>
              <h4 className="text-base font-black text-white mt-0.5">
                {activeTrack.name}
              </h4>
              <p className="text-xs text-zinc-400 mt-1 font-medium">
                {currentTrackCompleted} of {currentTrackTotal} Modules Completed • Official Certificate Status:{" "}
                <span className={currentTrackPercent === 100 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                  {currentTrackPercent === 100 ? "Unlocked & Ready" : "In Progress"}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (currentTrackPercent === 100) {
                    setActiveTab("certifications");
                    setShowCertModal(true);
                  } else {
                    setNoticeMessage("Complete all modules in this track to claim your certificate.");
                    setTimeout(() => setNoticeMessage(""), 3000);
                  }
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                  currentTrackPercent === 100
                    ? "bg-[#D4AF37] text-slate-950 hover:bg-[#D4AF37]/90 shadow-lg shadow-[#D4AF37]/20"
                    : "bg-zinc-800 text-zinc-400 cursor-not-allowed border border-zinc-700"
                }`}
              >
                <Award className="h-4 w-4" />
                <span>{currentTrackPercent === 100 ? "View Digital Certificate" : "Cert Locked"}</span>
              </button>
            </div>
          </div>

          {/* Modules Interactive List */}
          <div className="space-y-4">
            {activeTrack.modules.map((module, idx) => {
              const isCompleted = !!completedModules[module.id];

              return (
                <div
                  key={module.id}
                  className={`rounded-2xl border transition-all duration-300 p-5 relative overflow-hidden ${
                    isCompleted
                      ? "bg-emerald-500/5 border-emerald-500/30 dark:bg-emerald-950/10 dark:border-emerald-500/20 shadow-sm"
                      : "bg-zinc-50 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800 hover:border-amber-500/40"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    
                    <div className="flex items-start gap-3.5">
                      {/* Checkbox / Status Circle */}
                      <button
                        type="button"
                        onClick={() => toggleModuleCompletion(module.id)}
                        className={`mt-0.5 h-6 w-6 shrink-0 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                          isCompleted
                            ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                            : "border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-[#D4AF37]"
                        }`}
                        title={isCompleted ? "Mark module as pending" : "Mark module as completed"}
                      >
                        {isCompleted && <Check className="h-4 w-4 stroke-[3]" />}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-[#D4AF37]">
                            Module {idx + 1}: {module.code}
                          </span>
                          <span className="text-zinc-300 dark:text-zinc-700">•</span>
                          <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {module.duration}
                          </span>
                          {isCompleted ? (
                            <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[9px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Completed
                            </span>
                          ) : (
                            <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                              In Progress
                            </span>
                          )}
                        </div>

                        <h5 className="text-sm font-black text-zinc-900 dark:text-white mt-1">
                          {module.title}
                        </h5>

                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed font-medium">
                          {module.description}
                        </p>

                        {/* Skill Tags */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-3">
                          {module.skills.map((skill) => (
                            <span
                              key={skill}
                              className="bg-zinc-200/70 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-800 text-[9px] font-semibold px-2 py-0.5 rounded-md"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        {/* Lab Practical Task */}
                        <div className="mt-3.5 bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl flex items-start gap-2 text-xs">
                          <Sparkles className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                          <div>
                            <span className="text-[9px] font-mono font-bold uppercase text-zinc-400 dark:text-zinc-500 block">
                              Required Practical Project Task:
                            </span>
                            <span className="text-zinc-800 dark:text-zinc-200 font-semibold">
                              {module.projectTask}
                            </span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Quick Completion Action */}
                    <button
                      type="button"
                      onClick={() => toggleModuleCompletion(module.id)}
                      className={`shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer border self-start md:self-center ${
                        isCompleted
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                          : "bg-[#D4AF37] text-slate-950 border-[#D4AF37] hover:bg-[#D4AF37]/90 shadow-sm"
                      }`}
                    >
                      {isCompleted ? "Completed ✓" : "Mark Complete"}
                    </button>

                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* TAB CONTENT 2: CERTIFICATIONS & BADGES */}
      {activeTab === "certifications" && (
        <div className="space-y-6">
          <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <h4 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-wide">
              Official Accredited Credentials & Certifications
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Jovibe Code Tech Academy issues verifiable digital & physical certificates upon 100% module completion and payment of the official ₦5,500 certification fee.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {ACADEMY_TRACKS.map((track) => {
              const trackDone = track.modules.filter((m) => completedModules[m.id]).length;
              const isUnlocked = trackDone === track.modules.length;
              const certId = `JVC-CERT-2026-${track.code}-${studentId.split("-").pop()}`;

              return (
                <div
                  key={track.id}
                  className={`rounded-2xl border p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                    isUnlocked
                      ? "bg-gradient-to-br from-zinc-900 via-slate-900 to-zinc-900 border-[#D4AF37] text-white shadow-xl"
                      : "bg-zinc-50 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 opacity-90"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-xl ${isUnlocked ? "bg-[#D4AF37] text-slate-950" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"}`}>
                          <Award className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-[#D4AF37]">
                          {track.code}
                        </span>
                      </div>

                      <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border ${
                        isUnlocked
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                      }`}>
                        {isUnlocked ? "Ready for Issuance" : `In Progress (${trackDone}/${track.modules.length})`}
                      </span>
                    </div>

                    <h4 className={`text-sm font-black uppercase mt-4 ${isUnlocked ? "text-white" : "text-zinc-900 dark:text-white"}`}>
                      {track.certTitle}
                    </h4>

                    <p className={`text-xs mt-2 font-medium leading-relaxed ${isUnlocked ? "text-zinc-300" : "text-zinc-500 dark:text-zinc-400"}`}>
                      Issued by Jovibe Code Tech Academy (Sponsored by BATOSAM NIG.). Valid for digital verification across international employer registries.
                    </p>

                    {isUnlocked && (
                      <div className="mt-4 bg-slate-950/80 border border-zinc-800 p-3 rounded-xl font-mono text-[10px] text-zinc-400 flex items-center justify-between">
                        <span>Verification ID:</span>
                        <strong className="text-[#D4AF37] font-bold">{certId}</strong>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
                    <div className="text-[10px] font-mono">
                      <span className="block text-zinc-400">Official Cert Fee:</span>
                      <strong className={isUnlocked ? "text-[#D4AF37]" : "text-zinc-700 dark:text-zinc-300"}>
                        ₦5,500 (or ₦2,750 deposit)
                      </strong>
                    </div>

                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTrackId(track.id);
                          setShowCertModal(true);
                        }}
                        className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-slate-950 text-xs font-black uppercase px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                      >
                        <Award className="h-4 w-4" />
                        <span>Preview Certificate</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-600 flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        Complete Modules First
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: LAB ATTENDANCE & CLASS LOG */}
      {activeTab === "log" && (
        <div className="space-y-6">
          <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <h4 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-wide">
              Practical Lab Sessions & Maintenance Log
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Tuition is 100% sponsored. A nominal ₦200 per class session maintenance fee covers uninterrupted standby power generators and high-speed internet.
            </p>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
            <div className="p-4 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white">
                Recent Practical Session Attendance
              </span>
              <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-bold">
                100% Attendance Compliance
              </span>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
              {[
                { session: "Session 12", topic: "Express API Endpoint Proxy & Key Safety", date: "Today, 10:00 AM", fee: "₦200 Paid", status: "Present" },
                { session: "Session 11", topic: "Vibe Coding React UI Iterations", date: "Yesterday, 2:00 PM", fee: "₦200 Paid", status: "Present" },
                { session: "Session 10", topic: "System Instructions & Prompt Contexts", date: "Jul 24, 2026", fee: "₦200 Paid", status: "Present" },
                { session: "Session 09", topic: "Supabase Database Real-Time Subscriptions", date: "Jul 22, 2026", fee: "₦200 Paid", status: "Present" },
              ].map((log, i) => (
                <div key={i} className="p-4 flex items-center justify-between hover:bg-zinc-100/50 dark:hover:bg-zinc-900/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37] font-mono font-bold text-xs">
                      {log.session.replace("Session ", "")}
                    </div>
                    <div>
                      <h5 className="font-bold text-zinc-900 dark:text-white">{log.topic}</h5>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{log.date}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                      {log.fee}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300">
                      {log.status} ✓
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL DIGITAL CERTIFICATE PREVIEW MODAL */}
      <AnimatePresence>
        {showCertModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-950 text-white border-2 border-[#D4AF37] rounded-3xl p-6 sm:p-10 max-w-2xl w-full relative shadow-2xl overflow-hidden font-serif"
            >
              {/* Gold Ornamental Background Frame */}
              <div className="absolute inset-3 border border-[#D4AF37]/30 rounded-2xl pointer-events-none" />
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 text-center space-y-4">
                
                {/* Certificate Header */}
                <div className="flex flex-col items-center justify-center">
                  <div className="h-16 w-16 rounded-full bg-[#D4AF37]/20 border-2 border-[#D4AF37] flex items-center justify-center text-[#D4AF37] mb-2 shadow-inner">
                    <Award className="h-9 w-9" />
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-[#D4AF37] font-bold">
                    JOVIBE CODE TECH ACADEMY
                  </span>
                  <p className="font-sans text-[8px] tracking-widest text-zinc-400 uppercase mt-0.5">
                    Sponsored by BATOSAM NIG. • Badagry Expressway, Lagos
                  </p>
                </div>

                <div className="py-2">
                  <h2 className="text-xl sm:text-2xl font-black text-[#D4AF37] uppercase tracking-wider">
                    Certificate of Competence
                  </h2>
                  <p className="font-sans text-[10px] text-zinc-400 italic mt-1">
                    This is to officially certify that
                  </p>
                </div>

                {/* Candidate Name */}
                <div className="py-1 border-b border-t border-[#D4AF37]/40 max-w-md mx-auto">
                  <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-wide font-sans">
                    {studentName}
                  </h3>
                </div>

                <p className="font-sans text-xs text-zinc-300 max-w-lg mx-auto leading-relaxed font-normal">
                  has successfully fulfilled all academic curriculum requirements, practical laboratory sessions, and project tasks for the track:
                </p>

                <h4 className="text-base sm:text-lg font-black text-[#D4AF37] font-sans uppercase tracking-wide">
                  {activeTrack.certTitle}
                </h4>

                {/* Verification Badge Details */}
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto py-3 font-sans text-left text-[10px] bg-zinc-900/80 p-3.5 rounded-xl border border-zinc-800">
                  <div>
                    <span className="text-zinc-500 block font-mono">Verification ID:</span>
                    <strong className="text-[#D4AF37] font-mono">{certVerificationCode}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block font-mono">Date Issued:</span>
                    <strong className="text-white font-mono">{new Date().toISOString().split("T")[0]}</strong>
                  </div>
                </div>

                {/* Signatures & Actions */}
                <div className="pt-4 flex items-center justify-between font-sans border-t border-zinc-800">
                  <div className="text-left text-[9px]">
                    <span className="block font-bold text-white">Engr. Bato Sam</span>
                    <span className="text-zinc-500">Director of Academic Affairs</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCertModal(false)}
                      className="bg-[#D4AF37] text-slate-950 hover:bg-[#D4AF37]/90 text-xs font-black px-4 py-2 rounded-xl transition-all cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
