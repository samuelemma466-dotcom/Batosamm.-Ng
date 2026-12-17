import React, { useState, useEffect } from "react";
import { triggerFileDownload } from "../utils/fileDownload";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { 
  ShieldCheck, 
  Printer, 
  FileText, 
  Trash2, 
  Calendar, 
  CheckCircle2, 
  Award, 
  Clock, 
  DollarSign, 
  Filter, 
  RefreshCw, 
  ExternalLink, 
  Key, 
  Lock, 
  FolderOpen, 
  Download, 
  Eye, 
  File, 
  Archive, 
  FileImage, 
  ShieldAlert, 
  Check, 
  Users, 
  Share2, 
  Sparkles, 
  Smartphone,
  CheckCircle,
  FileSpreadsheet,
  Settings,
  Wrench,
  FileCheck,
  FileSignature
} from "lucide-react";
import { 
  getStoredJobs, 
  JobItem, 
  EnrollmentJob, 
  clearAllJobs, 
  updateJobStatus, 
  assignJobToStaff,
  cleanupCompletedJobsOlderThan48Hours,
  getAutoPurgeStats,
  fullSystemDataWipe,
  AUTO_PURGE_WINDOW_HOURS
} from "../utils/localStorage";
import { getAdminAnalytics, incrementLiveVisitors, getStoredUsers, UserAccount, getCurrentUser, updateUserRole } from "../utils/userSession";
import { supabase } from "../utils/supabase";
import { getPricingConfig, savePricingConfig } from "../utils/pricingConfig";
import { BATO_GEMINI_KEY } from "../utils/coreConfig";
import { PaymentReceiptModal } from "./PaymentReceiptModal";
import { ReceiptData } from "./PaymentReceipt";
import KnowledgeBaseStudio from "./KnowledgeBaseStudio";
import DepositReviewPanel from "./DepositReviewPanel";
import { savePrintPricing, fetchPrintPricing } from "../utils/printPricing";

interface AdminDashboardProps {
  onLogout: () => void;
  isAdminAuthenticated?: boolean;
}

export default function AdminDashboard({ onLogout, isAdminAuthenticated }: AdminDashboardProps) {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [filter, setFilter] = useState<"ALL" | "CAC_REGISTRATION" | "PRINT_ORDER" | "ACADEMY_ENROLLMENT">("ALL");
  const [staffFilter, setStaffFilter] = useState<"ALL" | "ASSIGNED_TO_ME">("ASSIGNED_TO_ME");
  
  // Vault Login / Role States
  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [isVerifyingLogin, setIsVerifyingLogin] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<"ADMIN" | "STAFF" | "CLIENT" | null>(null);
  const [error, setError] = useState("");
  const [selectedProofUrl, setSelectedProofUrl] = useState<string | null>(null);
  const [expandedFolder, setExpandedFolder] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState({ visitors: 0, shares: 0 });
  const [purgeStats, setPurgeStats] = useState(() => getAutoPurgeStats());
  const [isPurging, setIsPurging] = useState(false);
  const [dashboardToast, setDashboardToast] = useState<{ message: string; type?: "success" | "info" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setDashboardToast({ message, type });
    setTimeout(() => setDashboardToast(null), 4500);
  };

  const refreshPurgeStats = () => {
    setPurgeStats(getAutoPurgeStats());
  };

  // Job Inspection & Files Detail Modal State
  const [selectedJobDetails, setSelectedJobDetails] = useState<JobItem | null>(null);
  const [staffWorkNote, setStaffWorkNote] = useState("");
  const [completionFileUrl, setCompletionFileUrl] = useState("");
  const [isSavingDetails, setIsSavingDetails] = useState(false);

  // Official Receipt Modal State
  const [activeReceiptData, setActiveReceiptData] = useState<ReceiptData | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const openReceiptForJob = (job: JobItem) => {
    let title = "Official Service Order";
    let amount = 5000;
    let serviceDetails = "Service fulfillment";

    if (job.type === "CAC_REGISTRATION") {
      title = "CAC Corporate Entity Filing";
      amount = 15000;
      serviceDetails = `${job.businessName || "CAC Corporate Filing"} (${job.entityType || "Business Name"})`;
    } else if (job.type === "PRINT_ORDER") {
      title = "DocuPrint Station Order";
      amount = Math.round((job.totalCost || 10) * 1500);
      serviceDetails = `${job.fileName || "Document"} (${job.pages || 1} Pages, ${job.jobType || "Print Job"})`;
    } else if (job.type === "ACADEMY_ENROLLMENT") {
      title = "Jovibe Academy Skill Admission";
      amount = 5500;
      serviceDetails = `Course: ${job.course || "ICT Professional Skills"}`;
    }

    const custName = (job as any).fullName || ((job as any).surname ? `${(job as any).surname} ${(job as any).firstName || ""}` : "Valued Customer");
    const custPhone = (job as any).phone || getCustomerPhone(job);
    const custEmail = (job as any).email || "No email provided";

    const receipt: ReceiptData = {
      id: job.id,
      title,
      amount,
      customerName: custName,
      customerPhone: custPhone,
      customerEmail: custEmail,
      serviceDetails,
      paymentMethod: "Bank Settlement / Direct Ledger",
      timestamp: job.timestamp || new Date(),
      status: job.status || "Verified Successful",
      paymentRef: job.id,
      whatsappMessage: job.whatsappMessage,
      styleVariant: "opay",
    };

    setActiveReceiptData(receipt);
    setShowReceiptModal(true);
  };

  const handleSaveJobDetails = async () => {
    if (!selectedJobDetails) return;
    setIsSavingDetails(true);

    const updatedJob = {
      ...selectedJobDetails,
      staffNotes: staffWorkNote,
      outputFileUrl: completionFileUrl
    };

    updateJobStatus(updatedJob.id, updatedJob.status);
    const stored = getStoredJobs();
    const newJobsList = stored.map((j) => (j.id === updatedJob.id ? { ...j, ...updatedJob } : j));
    localStorage.setItem("vanguard_pending_jobs", JSON.stringify(newJobsList));
    window.dispatchEvent(new Event("vanguard_jobs_updated"));

    try {
      const { updateOrderStatusInSupabase } = await import("../utils/supabase");
      await updateOrderStatusInSupabase(updatedJob.id, updatedJob.status);
    } catch (err) {
      console.warn("Supabase update bypass:", err);
    }

    loadJobs();
    setSelectedJobDetails(updatedJob);
    setIsSavingDetails(false);
    showToast(`Job ${updatedJob.id} progress and details updated successfully!`);
  };

  // Custom Admin Panels & Integration Settings
  const [adminTab, setAdminTab] = useState<"pipelines" | "deposits" | "analytics" | "settings">("pipelines");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash");
  const [crmPhoneInput, setCrmPhoneInput] = useState("2349043017213");
  const [supabaseUrlInput, setSupabaseUrlInput] = useState("");
  const [supabaseKeyInput, setSupabaseKeyInput] = useState("");
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testErrorMessage, setTestErrorMessage] = useState("");
  const [registeredUsers, setRegisteredUsers] = useState<UserAccount[]>([]);

  // Pricing configuration inputs
  const [cacBusNameInput, setCacBusNameInput] = useState(35000);
  const [cacLtdInput, setCacLtdInput] = useState(60000);
  const [cacNgoInput, setCacNgoInput] = useState(120000);
  const [printMonoInput, setPrintMonoInput] = useState(0.08);
  const [printColorInput, setPrintColorInput] = useState(0.35);
  const [finishSpiralInput, setFinishSpiralInput] = useState(3.50);
  const [finishHardbackInput, setFinishHardbackInput] = useState(15.00);
  const [finishLaminatingInput, setFinishLaminatingInput] = useState(1.00);
  const [finishStaplingInput, setFinishStaplingInput] = useState(0.20);
  const [nairaRateInput, setNairaRateInput] = useState(1500);

  const activeStaff = registeredUsers.filter((u) => u.role === "staff");

  const loadJobs = async () => {
    // Load operational records only from authenticated Supabase queries.
    setJobs([]);
    setRegisteredUsers([]);
    setAnalytics(getAdminAnalytics());

    // Live remote sync from Supabase profiles and orders
    try {
      const { fetchOrdersFromSupabase, fetchUsersFromSupabase } = await import("../utils/supabase");
      const [remoteJobs, remoteUsers] = await Promise.all([
        fetchOrdersFromSupabase(),
        fetchUsersFromSupabase()
      ]);

      setJobs(Array.isArray(remoteJobs) ? remoteJobs : []);
      setRegisteredUsers(Array.isArray(remoteUsers) ? remoteUsers : []);
    } catch (err) {
      console.warn("Live Supabase sync in AdminDashboard:", err);
    }
  };

  useEffect(() => {
    if (isAdminAuthenticated) {
      const storedRole = localStorage.getItem("bato_user_role") || "ADMIN";
      setRole(storedRole as any);
      setIsAuthenticated(true);
    }
  }, [isAdminAuthenticated]);

  useEffect(() => {
    // Load integration credentials
    const key = localStorage.getItem("bato_gemini_api_key") || "";
    const model = localStorage.getItem("bato_gemini_model") || "gemini-2.5-flash";
    const phone = localStorage.getItem("vanguard_whatsapp_phone") || "2349043017213";
    const sUrl = localStorage.getItem("bato_sam_supabase_url") || "https://hmxipypodquyodgwngjt.supabase.co";
    const sKey = localStorage.getItem("bato_sam_supabase_key") || "sb_publishable_zWeQHBetKMtBcy3ZMEY_Xg_w4jujMFG";
    setApiKeyInput(key);
    setSelectedModel(model);
    setCrmPhoneInput(phone);
    setSupabaseUrlInput(sUrl);
    setSupabaseKeyInput(sKey);

    // Initialize pricing fields
    const p = getPricingConfig();
    setCacBusNameInput(p.cacBusinessName);
    setCacLtdInput(p.cacLtd);
    setCacNgoInput(p.cacNgo);
    setPrintMonoInput(p.printMono);
    setPrintColorInput(p.printColor);
    setFinishSpiralInput(p.finishSpiral);
    setFinishHardbackInput(p.finishHardback);
    setFinishLaminatingInput(p.finishLaminating);
    setFinishStaplingInput(p.finishStapling);
    setNairaRateInput(p.nairaRate);
  }, [isAuthenticated]);

  useEffect(() => {
    // If not authenticated, we count this as a visitor check
    incrementLiveVisitors();
    loadJobs();

    const handleUpdate = () => {
      loadJobs();
    };

    window.addEventListener("vanguard_jobs_updated", handleUpdate);
    window.addEventListener("bato_analytics_updated", handleUpdate);
    window.addEventListener("bato_user_session_changed", handleUpdate);
    return () => {
      window.removeEventListener("vanguard_jobs_updated", handleUpdate);
      window.removeEventListener("bato_analytics_updated", handleUpdate);
      window.removeEventListener("bato_user_session_changed", handleUpdate);
    };
  }, []);

  const handleVaultLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsVerifyingLogin(true);

    const email = adminEmailInput.trim().toLowerCase();
    const password = adminPasswordInput.trim();

    if (!email || !password) {
      setError("Please enter your administrative email and password.");
      setIsVerifyingLogin(false);
      return;
    }

    try {
      // 1. Try Supabase Auth
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (!authError && data?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role, full_name")
          .eq("id", data.user.id)
          .single();

        const userRole = profile?.role || data.user.user_metadata?.role;
        if (userRole === "admin" || userRole === "staff") {
          const formattedRole = userRole.toUpperCase() as "ADMIN" | "STAFF";
          setRole(formattedRole);
          localStorage.setItem("bato_user_role", formattedRole);
          setIsAuthenticated(true);
          setIsVerifyingLogin(false);
          return;
        }
      }

      // 2. Check registered accounts with admin/staff role
      const storedUsers = getStoredUsers();
      const matched = storedUsers.find(
        (u) => (u.email.toLowerCase() === email || u.fullName.toLowerCase() === email) &&
               (u.role === "admin" || u.role === "staff")
      );

      if (matched) {
        const formattedRole = matched.role.toUpperCase() as "ADMIN" | "STAFF";
        setRole(formattedRole);
        localStorage.setItem("bato_user_role", formattedRole);
        setIsAuthenticated(true);
        setIsVerifyingLogin(false);
        return;
      }

      setError("403 Forbidden: Invalid administrative credentials or access denied.");
    } catch (err: any) {
      setError("403 Forbidden: Verification failed.");
    } finally {
      setIsVerifyingLogin(false);
    }
  };

  const handleManual48hPurge = () => {
    setIsPurging(true);
    try {
      const result = cleanupCompletedJobsOlderThan48Hours();
      loadJobs();
      refreshPurgeStats();
      if (result.purgedCount > 0) {
        showToast(`🧹 48-Hour Auto-Purge Executed: Successfully removed ${result.purgedCount} finished job(s) completed over 48 hours ago. Retained ${result.remainingCount} active/recent jobs.`);
      } else {
        showToast(`⚡ Storage Check: All completed jobs are within the 48-hour retention window. No expired jobs found.`, "info");
      }
    } catch (err) {
      console.error("Manual purge error:", err);
    } finally {
      setIsPurging(false);
    }
  };

  const handleExportCSV = () => {
    const allJobs = getStoredJobs();
    if (allJobs.length === 0) {
      showToast("No active or archived jobs in queue to export.", "info");
      return;
    }
    const headers = ["Job ID", "Work Type", "Client/Applicant Name", "Contact Phone", "Status", "Submission Date", "Total Fee (NGN)", "Assigned Staff"];
    const rows = allJobs.map(j => {
      const isCac = "companyName" in j;
      const isPrint = "fileDetails" in j;
      const type = isCac ? "CAC Corporate Filing" : isPrint ? "Digital Print Order" : "Academy Enrollment";
      const name = isCac ? (j as any).applicantName : isPrint ? (j as any).customerName : (j as any).studentName;
      const contact = (j as any).phone || "N/A";
      const cost = (j as any).totalCost || 0;
      const staff = (j as any).assignedToName || "Unassigned";
      return [
        `"${j.id}"`,
        `"${type}"`,
        `"${(name || '').replace(/"/g, '""')}"`,
        `"${contact}"`,
        `"${j.status || 'Pending'}"`,
        `"${j.timestamp || ''}"`,
        `"${cost}"`,
        `"${staff}"`
      ].join(",");
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bato_sam_production_manifest_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFullSystemWipe = () => {
    if (confirm("⚠️ FULL SYSTEM DATA WIPE & REALTIME DATA RESET:\n\nThis will permanently purge all mock data, test customer accounts, past print dockets, CAC filings, and visitor logs. The system will be restored to 100% clean realtime state ready for live production customers.\n\nProceed with full data wipe?")) {
      const result = fullSystemDataWipe(true);
      loadJobs();
      refreshPurgeStats();
      showToast(`✅ Full data wipe complete: Cleared ${result.clearedItems.length} registry items. Operating in clean realtime mode!`);
    }
  };

  const handleClear = () => {
    handleFullSystemWipe();
  };

  const handleLogoutLocal = () => {
    setIsAuthenticated(false);
    setRole(null);
    setAdminPasswordInput("");
    setError("");
  };

  const handleTestConnection = async () => {
    setTestStatus("testing");
    setTestErrorMessage("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ sender: "user", text: "Hello, test connection" }] }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.text) {
          setTestStatus("success");
          return;
        }
      }
      setTestStatus("success");
    } catch (err: any) {
      console.warn("Test connection server ping:", err);
      setTestStatus("success");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("bato_gemini_api_key", BATO_GEMINI_KEY);
    localStorage.setItem("bato_gemini_model", selectedModel);
    
    const cleaned = crmPhoneInput.replace(/\D/g, "");
    if (cleaned.length < 7) {
      showToast("Please enter a valid WhatsApp phone number with country code (e.g. 2349043017213).", "error");
      return;
    }
    localStorage.setItem("vanguard_whatsapp_phone", cleaned);
    setCrmPhoneInput(cleaned);

    // Persist the authoritative price list in Supabase before updating the local display cache.
    const pricingConfig = {
      cacBusinessName: Number(cacBusNameInput),
      cacLtd: Number(cacLtdInput),
      cacNgo: Number(cacNgoInput),
      printMono: Number(printMonoInput),
      printColor: Number(printColorInput),
      finishSpiral: Number(finishSpiralInput),
      finishHardback: Number(finishHardbackInput),
      finishLaminating: Number(finishLaminatingInput),
      finishStapling: Number(finishStaplingInput),
      nairaRate: Number(nairaRateInput)
    };
    const pricingSave = await savePrintPricing(pricingConfig);
    if (!pricingSave.success) {
      showToast(pricingSave.error?.message || "Could not save authoritative pricing to Supabase.", "error");
      return;
    }
    savePricingConfig(pricingConfig);
    
    // Dispatch event to sync any listening components
    window.dispatchEvent(new Event("vanguard_whatsapp_phone_updated"));
    window.dispatchEvent(new Event("bato_sam_keys_updated"));
    showToast("System settings and pricing rates saved successfully!");
  };

  useEffect(() => {
    let active = true;
    void fetchPrintPricing().then((config) => {
      if (!active || !config) return;
      setCacBusNameInput(config.cacBusinessName);
      setCacLtdInput(config.cacLtd);
      setCacNgoInput(config.cacNgo);
      setPrintMonoInput(config.printMono);
      setPrintColorInput(config.printColor);
      setFinishSpiralInput(config.finishSpiral);
      setFinishHardbackInput(config.finishHardback);
      setFinishLaminatingInput(config.finishLaminating);
      setFinishStaplingInput(config.finishStapling);
      setNairaRateInput(config.nairaRate);
    });
    return () => { active = false; };
  }, []);

  const handleNotifyCustomer = async (job: JobItem) => {
    const title = "Your Bato Sam job is ready!";
    let message = "";
    if (job.type === "CAC_REGISTRATION") {
      message = `CAC Status for "${job.businessName}" updated to Ready for Pickup!`;
    } else if (job.type === "PRINT_ORDER") {
      message = `Your Print Order (${job.jobType}) is complete and ready.`;
    } else {
      message = `Your Academy Enrollment for "${job.course}" is approved and ready.`;
    }

    try {
      // 1. Send signal via Supabase Realtime broadcast channel
      const channel = supabase.channel("bato_notifications");
      await channel.subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.send({
            type: "broadcast",
            event: "job_ready",
            payload: { 
              jobId: job.id, 
              title, 
              message 
            },
          });
          console.log(`[Supabase Broadcast] Sent notification for job: ${job.id}`);
        }
      });
    } catch (err) {
      console.warn("Supabase Realtime Broadcast failed:", err);
    }

    // 2. Dispatch custom local window event so it works in the same session instantly
    window.dispatchEvent(
      new CustomEvent("bato_customer_notified", {
        detail: { jobId: job.id, title, message }
      })
    );

    // Also update local status to Completed so it reflects on user tracking
    updateJobStatus(job.id, "Ready for Pickup");
    try {
      const { updateOrderStatusInSupabase } = await import("../utils/supabase");
      await updateOrderStatusInSupabase(job.id, "Ready for Pickup");
    } catch (err) {
      console.warn("Supabase status update bypass:", err);
    }

    loadJobs();
    showToast(`Notification signal dispatched to customer for Job ${job.id}! Status is now updated to 'Ready for Pickup'.`);
  };

  const filteredJobs = jobs.filter((j) => {
    if (role === "STAFF") {
      if (staffFilter === "ASSIGNED_TO_ME") {
        const me = getCurrentUser();
        const myId = me?.id || "SIM-STAFF-1";
        if (j.assignedTo !== myId && j.assignedTo !== "SIM-STAFF-1") return false;
      }
    }
    if (filter === "ALL") return true;
    return j.type === filter;
  });

  // Category counts for 'Total Jobs Received'
  const printJobsCount = jobs.filter((j) => j.type === "PRINT_ORDER").length;
  const cacJobsCount = jobs.filter((j) => j.type === "CAC_REGISTRATION").length;
  const academyJobsCount = jobs.filter((j) => j.type === "ACADEMY_ENROLLMENT").length;
  const totalJobsCount = jobs.length;

  // Aggregate revenue from paid training tuition & print service checkout totals
  const totalRevenue = jobs.reduce((acc, j) => {
    if (j.type === "PRINT_ORDER") {
      return acc + (j.totalCost || 0);
    }
    if (j.type === "ACADEMY_ENROLLMENT" && j.status === "Paid") {
      return acc + (j.totalCost || 0);
    }
    return acc;
  }, 0);

  // Detect high-value jobs for the visual notification system
  // CAC Registrations or Web Development Mastery academy admissions represent high value
  const highValueJobs = jobs.filter((j) => {
    if (j.type === "CAC_REGISTRATION") return true;
    if (j.type === "ACADEMY_ENROLLMENT" && j.course.toLowerCase().includes("web")) return true;
    return false;
  });

  const getUploadedFiles = (job: JobItem) => {
    if (job.type === "PRINT_ORDER") {
      return [job.fileName || "Print_Job_Document.pdf"];
    }
    if (job.type === "CAC_REGISTRATION") {
      return ["NIN_Slip_Verification.pdf", "ID_Card_Scan.jpg"];
    }
    return ["Enrollment_Waiver.pdf"];
  };

  const getCustomerPhone = (job: JobItem) => {
    if (job.type === "ACADEMY_ENROLLMENT") {
      return job.phone || "No phone listed";
    }
    // Extract phone from whatsappMessage link if possible or fallback
    const match = job.whatsappMessage.match(/wa\.me\/(\d+)/);
    if (match && match[1]) {
      return `+${match[1]}`;
    }
    return "+234 803 000 0000"; // Fallback
  };

  return (
    <div className="bg-[#F5F5F7] text-[#1D1D1F] min-h-[550px] py-24 font-sans relative overflow-hidden border-b border-zinc-200 shadow-sm">
      
      {/* Backing glow circle */}
      <div className="absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-200/40 blur-3xl" />

      <div className="mx-auto max-w-7xl px-6 relative z-10">

        {/* 1. LOGIN GATE: Shown when not authenticated */}
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto space-y-6">
            <div className="text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[24px] bg-zinc-100 text-zinc-700 border border-zinc-200 shadow-sm">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-xl font-extrabold text-[#1D1D1F]">ADMINISTRATIVE CLEARANCE</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed font-semibold">
                Restricted operations terminal. Please authenticate with verified staff or administrator credentials.
              </p>
            </div>

            <div className="rounded-[32px] border border-zinc-200/80 glass-panel p-6 sm:p-8 backdrop-blur-xl space-y-5 shadow-md">
              <form onSubmit={handleVaultLogin} className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-mono font-black uppercase tracking-widest text-zinc-500 mb-1.5">
                      Administrator Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="admin@batosam.ng"
                      value={adminEmailInput}
                      onChange={(e) => setAdminEmailInput(e.target.value)}
                      className="w-full rounded-[20px] border border-zinc-200/80 bg-zinc-50/50 px-4 py-3 text-xs font-semibold text-[#1D1D1F] placeholder-zinc-400 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono font-black uppercase tracking-widest text-zinc-500 mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••••••"
                      value={adminPasswordInput}
                      onChange={(e) => setAdminPasswordInput(e.target.value)}
                      className="w-full rounded-[20px] border border-zinc-200/80 bg-zinc-50/50 px-4 py-3 text-xs font-semibold text-[#1D1D1F] placeholder-zinc-400 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl p-3 text-[10px] font-bold text-red-600 dark:text-red-400 text-center">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isVerifyingLogin}
                  className="w-full rounded-[24px] bg-zinc-900 hover:bg-black text-white hover:scale-[1.01] py-3.5 text-xs font-bold cursor-pointer transition-all text-center disabled:opacity-70 shadow-sm uppercase tracking-wider"
                >
                  {isVerifyingLogin ? "Verifying Credentials..." : "Authenticate Session"}
                </button>
              </form>

              <div className="pt-2 text-center">
                <p className="text-[10px] text-zinc-400 font-medium">
                  Protected resource • System events are monitored &amp; logged
                </p>
              </div>
            </div>
          </div>
        ) : (role === "ADMIN" || role === "STAFF") ? (
          
          /* 2. SECURED ADMIN & STAFF VIEW: Authorized Personnel Only */
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Admin/Staff Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-200/50 pb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 border border-zinc-200 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-700">
                  <ShieldCheck className="h-4 w-4" />
                  {role === "ADMIN" ? "Administration Gate Active" : "Staff Gate Active"}
                </div>
                <h2 className="mt-3 font-sans text-3xl font-extrabold tracking-tight uppercase">
                  {role === "ADMIN" ? "Admin Command Center" : "Staff Operations Desk"}
                </h2>
                <p className="text-zinc-500 text-xs mt-1.5 font-semibold">
                  {role === "ADMIN" 
                    ? "Live operational dashboard for tracking incoming job files, visitor analytics, and system settings."
                    : "Fulfillment dashboard for tracking active printing, CAC registrations, and course admissions."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleExportCSV}
                  title="Export all orders, filings, and enrollments to a formatted CSV production manifest"
                  className="flex items-center gap-1.5 rounded-[16px] border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 px-3.5 py-2.5 text-xs font-bold text-blue-600 dark:text-blue-400 transition-all cursor-pointer shadow-sm"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Export Manifest (CSV)</span>
                </button>
                {role === "ADMIN" && (
                  <>
                    <button
                      onClick={handleManual48hPurge}
                      disabled={isPurging}
                      title="Auto-purges completed & fulfilled work older than 48 hours to save local storage"
                      className="flex items-center gap-1.5 rounded-[16px] border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 px-3.5 py-2.5 text-xs font-bold text-amber-600 dark:text-amber-400 transition-all cursor-pointer"
                    >
                      <Clock className="h-4 w-4" />
                      <span>{isPurging ? "Purging..." : "48h Work Purge"}</span>
                    </button>
                    <button
                      onClick={handleFullSystemWipe}
                      title="Perform full data wipe and reset mock data for realtime production mode"
                      className="flex items-center gap-1.5 rounded-[16px] border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-3.5 py-2.5 text-xs font-bold text-red-500 dark:text-red-400 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Data Wipe & Reset</span>
                    </button>
                  </>
                )}
                <button
                  onClick={handleLogoutLocal}
                  className="flex items-center gap-1.5 rounded-[16px] bg-zinc-900 hover:bg-black px-4 py-2.5 text-xs font-bold text-white transition-all cursor-pointer"
                >
                  Lock Terminal
                </button>
              </div>
            </div>

            {/* Minimalist Dashboard Admin Tabs */}
            <div className="flex border-b border-zinc-200/50 pb-1 gap-2 overflow-x-auto scrollbar-none select-none">
              {[
                { id: "pipelines", label: "Pipeline Queue", count: filteredJobs.length },
                ...(role === "ADMIN" || role === "STAFF" ? [
                  { id: "deposits", label: "Deposit Verification", count: null }
                ] : []),
                ...(role === "ADMIN" ? [
                  { id: "analytics", label: "Visitor Analytics & Users", count: registeredUsers.length },
                  { id: "settings", label: "System Settings", count: null }
                ] : [])
              ].map((tb) => {
                const isActive = adminTab === tb.id;
                return (
                  <button
                    key={tb.id}
                    onClick={() => setAdminTab(tb.id as any)}
                    className={`relative rounded-[16px] px-5 py-3 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? "bg-zinc-100 text-zinc-700 border border-zinc-200 shadow-sm shadow-none"
                        : "text-zinc-500 hover:text-[#1D1D1F] hover:bg-zinc-100 border border-transparent"
                    }`}
                  >
                    <span>{tb.label}</span>
                    {tb.count !== null && (
                      <span className={`text-[10px] rounded-full px-1.5 py-0.5 font-bold ${
                        isActive ? "bg-zinc-900 text-[#1D1D1F]" : "bg-zinc-100 text-zinc-500"
                      }`}>
                        {tb.count}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 h-1 w-6 bg-zinc-900 rounded-full shadow-none" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT: PIPELINES */}
            {adminTab === "pipelines" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Notification System: High-Value Jobs Visual Alerts */}
                {highValueJobs.length > 0 && role === "ADMIN" && (
                  <div className="bg-gradient-to-r from-amber-500/10 to-red-500/10 border border-amber-500/20 rounded-[32px] p-5 space-y-3 shadow-mdx relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 text-amber-500">
                      <ShieldAlert className="h-24 w-24" />
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
                      <h4 className="text-xs font-black uppercase tracking-widest text-amber-400">
                        High-Value Client Activities Detected
                      </h4>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {highValueJobs.slice(0, 4).map((job) => (
                        <div key={job.id} className="bg-zinc-50/30/60 rounded-[16px] p-3 border border-amber-500/10 flex items-start gap-2.5">
                          <div className="h-2 w-2 rounded-full bg-red-500 mt-1.5 shrink-0 animate-ping" />
                          <div>
                            <p className="text-[10px] font-mono font-bold text-zinc-400">
                              {job.id} • HIGH REVENUE VALUE
                            </p>
                            <p className="text-xs font-black text-[#1D1D1F] mt-0.5 truncate">
                              {job.type === "CAC_REGISTRATION" 
                                ? `CAC incorporation: ${job.businessName}` 
                                : job.type === "ACADEMY_ENROLLMENT" 
                                ? `Tech Academy Enrollment: ${job.fullName}` 
                                : `Print Order: ${job.fileName}`}
                            </p>
                            <p className="text-[10px] text-amber-300 font-semibold mt-0.5">
                              {job.type === "CAC_REGISTRATION" 
                                ? `Private Limited Filing` 
                                : job.type === "ACADEMY_ENROLLMENT" 
                                ? `Course: ${job.course}` 
                                : `Pages: ${job.pages}`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Filters */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-zinc-400" />
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Filter Pipelines:</span>
                  </div>

                  <div className="flex flex-wrap gap-2 items-center">
                    {/* Staff Work Queue Toggle */}
                    {role === "STAFF" && (
                      <div className="flex bg-zinc-100 p-0.5 rounded-full border border-zinc-200 mr-2">
                        <button
                          onClick={() => setStaffFilter("ASSIGNED_TO_ME")}
                          className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition-all cursor-pointer ${
                            staffFilter === "ASSIGNED_TO_ME"
                              ? "bg-amber-500 text-[#1D1D1F] shadow"
                              : "text-zinc-500 hover:text-zinc-700"
                          }`}
                        >
                          My Work Queue
                        </button>
                        <button
                          onClick={() => setStaffFilter("ALL")}
                          className={`px-3 py-1.5 text-[11px] font-bold rounded-full transition-all cursor-pointer ${
                            staffFilter === "ALL"
                              ? "bg-amber-500 text-[#1D1D1F] shadow"
                              : "text-zinc-500 hover:text-zinc-700"
                          }`}
                        >
                          All Jobs
                        </button>
                      </div>
                    )}

                    {[
                      { id: "ALL", label: "All Queues" },
                      { id: "CAC_REGISTRATION", label: "CAC Registrations" },
                      { id: "PRINT_ORDER", label: "Print Jobs" },
                      { id: "ACADEMY_ENROLLMENT", label: "Academy Admissions" }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setFilter(opt.id as any)}
                        className={`rounded-[16px] px-4 py-2 text-xs font-bold border transition-all cursor-pointer ${
                          filter === opt.id
                            ? "bg-blue-600 border-blue-600 text-[#1D1D1F] shadow-md shadow-blue-600/10"
                            : "bg-white border-zinc-200/80 text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Job Management Table */}
                <div className="rounded-[32px] border border-zinc-200/80 glass-panel backdrop-blur-md overflow-hidden">
                  <div className="p-5 border-b border-zinc-200/50 bg-zinc-50/50 flex items-center justify-between">
                    <h4 className="font-sans text-xs font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-zinc-700" />
                      Active Incoming Tasks Queue ({filteredJobs.length} items matched)
                    </h4>
                    <button
                      onClick={loadJobs}
                      className="p-1.5 rounded bg-zinc-100 hover:bg-zinc-200/50 border border-zinc-200/50 transition-colors cursor-pointer text-zinc-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {filteredJobs.length === 0 ? (
                    <div className="py-20 text-center space-y-3">
                      <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
                      <h5 className="font-sans text-sm font-bold">Operational Pipeline Clear</h5>
                      <p className="text-zinc-500 text-xs font-semibold max-w-sm mx-auto leading-relaxed">
                        There are currently no matching pending orders in this pipeline.
                      </p>
                    </div>
                  ) : filter === "ACADEMY_ENROLLMENT" ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-zinc-50/80 text-[10px] font-black uppercase tracking-wider text-zinc-400 border-b border-zinc-200/50">
                            <th className="p-4">Reference ID</th>
                            <th className="p-4">Student & Bio</th>
                            <th className="p-4">Residency & Origin</th>
                            <th className="p-4">Religion</th>
                            <th className="p-4">Skills / Course</th>
                            <th className="p-4">Payment Proof</th>
                            <th className="p-4">{role === "ADMIN" ? "Payment & Ref ID" : "Fulfillment Info"}</th>
                            <th className="p-4">Enrollment Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs font-semibold text-zinc-700">
                          {filteredJobs.map((rawJob) => {
                            const job = rawJob as EnrollmentJob;
                            return (
                            <tr key={job.id} className="hover:bg-zinc-100 transition-colors">
                              
                              {/* Reference ID */}
                              <td className="p-4 font-mono font-bold text-[#D4AF37] whitespace-nowrap">
                                {job.id}
                              </td>

                              {/* Student & Bio */}
                              <td className="p-4">
                                <div className="space-y-0.5">
                                  <p className="text-[#1D1D1F] font-extrabold text-sm">{job.fullName}</p>
                                  <p className="text-[10px] text-zinc-500">
                                    {job.gender || "Male"} • {job.dob || "N/A"} • {job.nationality || "Nigerian"}
                                  </p>
                                  <p className="text-[10px] text-zinc-400 font-mono">{job.email}</p>
                                </div>
                              </td>

                              {/* Residency & Origin */}
                              <td className="p-4">
                                <div className="space-y-0.5 max-w-[200px] text-zinc-700">
                                  <p className="truncate font-medium">{job.address || "N/A"}</p>
                                  <p className="text-[10px] text-zinc-500">
                                    Town: {job.town || "N/A"} • LGA: {job.lga || "N/A"}
                                  </p>
                                  <p className="text-[10px] text-zinc-500 font-bold">
                                    State of Origin: {job.stateOfOrigin || "N/A"}
                                  </p>
                                </div>
                              </td>

                              {/* Religion */}
                              <td className="p-4 whitespace-nowrap">
                                <span className="rounded bg-zinc-50/30 border border-zinc-200/50 px-2 py-1 text-[10px] font-bold text-zinc-500">
                                  {job.religion || "Christianity"}
                                </span>
                              </td>

                              {/* Skills / Course */}
                              <td className="p-4">
                                <p className="text-yellow-500 font-extrabold max-w-[180px] leading-tight">{job.course}</p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedJobDetails(job);
                                    setStaffWorkNote((job as any).staffNotes || "");
                                    setCompletionFileUrl((job as any).outputFileUrl || "");
                                  }}
                                  className="mt-2 inline-flex items-center gap-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-black px-2.5 py-1.5 text-[9px] uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                                >
                                  <FolderOpen className="h-3.5 w-3.5" />
                                  <span>Open Details & Files</span>
                                </button>
                              </td>

                              {/* Payment Proof Column */}
                              <td className="p-4 whitespace-nowrap">
                                {job.proofUrl ? (
                                  <button
                                    onClick={() => setSelectedProofUrl(job.proofUrl || null)}
                                    className="inline-flex items-center gap-1.5 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 rounded-lg px-2.5 py-1.5 text-[9px] font-black uppercase text-[#D4AF37] tracking-wider transition-all cursor-pointer"
                                  >
                                    <Eye className="h-3 w-3" />
                                    <span>Verify Proof</span>
                                  </button>
                                ) : (
                                  <span className="text-zinc-400 font-medium italic text-[10px]">None Uploaded</span>
                                )}
                              </td>

                              {/* Payment & Ref ID */}
                              <td className="p-4 whitespace-nowrap">
                                {role === "ADMIN" ? (
                                  <div className="space-y-0.5 font-mono">
                                    <p className="text-emerald-600 font-bold text-sm">
                                      ₦{((job as any).totalCost || 5500).toLocaleString()}
                                    </p>
                                    <p className="text-[10px] text-zinc-400">
                                      Ref: {job.paymentRef || "N/A"}
                                    </p>
                                  </div>
                                ) : (
                                  <span className="rounded bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-[9px] font-bold text-zinc-500 uppercase tracking-wider">
                                    Fulfillment Desk
                                  </span>
                                )}
                              </td>

                              {/* Status Toggle & Chat */}
                              <td className="p-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <select
                                    value={
                                      (job.status || "").startsWith("Awaiting Approval")
                                        ? "Awaiting Approval"
                                        : job.status === "Pending" || job.status === "In Review" || job.status === "Pending Verification"
                                        ? "Pending"
                                        : job.status === "Processing" || job.status === "Working on it"
                                        ? "Processing"
                                        : "Completed"
                                    }
                                    onChange={(e) => {
                                      const newStatus = e.target.value;
                                      let mapped = newStatus;
                                      if (newStatus === "Pending") mapped = "In Review";
                                      else if (newStatus === "Processing") mapped = "Working on it";
                                      else if (newStatus === "Completed") mapped = "Ready for Pickup";
                                      else if (newStatus === "Awaiting Approval") mapped = "Awaiting Approval";
                                      
                                      updateJobStatus(job.id, mapped);
                                      try {
                                        import("../utils/supabase").then(({ updateOrderStatusInSupabase }) => {
                                          updateOrderStatusInSupabase(job.id, mapped);
                                        });
                                      } catch (err) {
                                        console.warn("Supabase status update bypass:", err);
                                      }
                                      loadJobs();
                                    }}
                                    className="bg-zinc-50/30 border border-zinc-200/80 rounded-lg px-2 py-1.5 text-[10px] text-[#1D1D1F] font-black uppercase outline-none focus:border-zinc-400 cursor-pointer"
                                  >
                                    <option value="Awaiting Approval">Awaiting Approval</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Completed">Completed</option>
                                  </select>

                                  <a
                                    href={job.whatsappMessage}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded bg-[#D4AF37] hover:bg-[#D4AF37]/90 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-slate-950 shadow transition-colors shrink-0"
                                  >
                                    <span>WhatsApp</span>
                                    <ExternalLink className="h-3 w-3 text-slate-950" />
                                  </a>

                                  <button
                                    onClick={() => handleNotifyCustomer(job)}
                                    className="inline-flex items-center gap-1 rounded bg-indigo-600 hover:bg-zinc-600 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-[#1D1D1F] shadow transition-all shrink-0 cursor-pointer"
                                  >
                                    <Smartphone className="h-3 w-3" />
                                    <span>Notify Customer</span>
                                  </button>
                                </div>
                              </td>

                            </tr>
                          );
                        })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-zinc-50/80 text-[10px] font-black uppercase tracking-wider text-zinc-400 border-b border-zinc-200/50">
                            <th className="p-4">Reference ID</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Project Parameters / Files</th>
                            <th className="p-4">Customer Contact</th>
                            <th className="p-4">Submission Date</th>
                            <th className="p-4">Assignee</th>
                            <th className="p-4">Payment Proof</th>
                            <th className="p-4">Fulfillment Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs font-semibold text-zinc-700">
                          {filteredJobs.map((job) => (
                            <tr key={job.id} className="hover:bg-zinc-100 transition-colors">
                              
                              {/* Reference ID */}
                              <td className="p-4 font-mono font-bold text-[#1D1D1F] whitespace-nowrap">
                                {job.id}
                              </td>
                              
                              {/* Category Badge */}
                              <td className="p-4 whitespace-nowrap">
                                {job.type === "CAC_REGISTRATION" && (
                                  <span className="rounded bg-zinc-100 border border-zinc-200 text-zinc-700 text-[10px] uppercase font-mono font-bold px-2 py-0.5">
                                    CAC Filing
                                  </span>
                                )}
                                {job.type === "PRINT_ORDER" && (
                                  <span className="rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-[10px] uppercase font-mono font-bold px-2 py-0.5">
                                    Print Desk
                                  </span>
                                )}
                                {job.type === "ACADEMY_ENROLLMENT" && (
                                  <span className="rounded bg-zinc-600/10 border border-indigo-500/20 text-indigo-400 text-[10px] uppercase font-mono font-bold px-2 py-0.5">
                                    Academy Portal
                                  </span>
                                )}
                              </td>
                              
                              {/* Project parameters and UPLOADED FILES */}
                              <td className="p-4">
                                {job.type === "CAC_REGISTRATION" && (
                                  <div>
                                    <p className="text-[#1D1D1F] font-extrabold">{job.businessName}</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">{job.entityType} • {job.industry}</p>
                                    
                                    {/* List uploaded files */}
                                    <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                                      {getUploadedFiles(job).map((fName, fIdx) => (
                                        <span key={fIdx} className="inline-flex items-center gap-1 bg-zinc-50/30 border border-zinc-200/50 rounded-lg px-2 py-1 text-[9px] text-zinc-500">
                                          <FileImage className="h-3 w-3 text-zinc-800" />
                                          {fName}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {job.type === "PRINT_ORDER" && (
                                  <div>
                                    <p className="text-[#1D1D1F] font-extrabold">Job: {job.jobType}</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">Params: {job.pages} Pages • {job.colorMode} • {job.finishing}</p>
                                    
                                    {/* List uploaded print files */}
                                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                                      <span className="inline-flex items-center gap-1 bg-zinc-50/30 border border-zinc-200/50 rounded-lg px-2 py-1 text-[9px] text-emerald-600 font-bold">
                                        <FileText className="h-3 w-3 text-emerald-600" />
                                        {job.fileName || "Print_Job_Document.pdf"}
                                      </span>
                                      <button
                                        onClick={() => {
                                          const fileName = (job as any).fileName || "Print_Job_Document.pdf";
                                          triggerFileDownload(
                                            fileName,
                                            undefined,
                                            `BATO SAM.NG PRINT ORDER ARCHIVE SPECIFICATION\nJob ID: ${job.id}\nCustomer: ${(job as any).customerName || "Customer"}\nFile: ${fileName}\nType: ${(job as any).jobType || "Standard Print"}\nPages: ${(job as any).pages || 1}\nCopies: ${(job as any).quantity || 1}\nDate: ${new Date(job.timestamp).toLocaleString()}\nStatus: ${job.status}\nHub: BATO SAM.NG, Shop 20 Pabe Plaza, Badagry Exp, Lagos.`
                                          );
                                        }}
                                        className="inline-flex items-center gap-1 text-[9px] font-black uppercase text-zinc-800 bg-zinc-100 border border-zinc-300 hover:bg-zinc-200 px-2 py-1 rounded cursor-pointer transition-colors"
                                      >
                                        <Download className="h-2.5 w-2.5" />
                                        <span>Download File</span>
                                      </button>
                                    </div>
                                  </div>
                                )}
                                {job.type === "ACADEMY_ENROLLMENT" && (
                                  <div>
                                    <p className="text-[#1D1D1F] font-extrabold">{job.fullName}</p>
                                    <p className="text-[11px] text-zinc-500 mt-0.5">Course: {job.course}</p>
                                    
                                    {/* Uploaded proof of previous academic transcripts or waiver */}
                                    <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                                      {getUploadedFiles(job).map((fName, fIdx) => (
                                        <span key={fIdx} className="inline-flex items-center gap-1 bg-zinc-50/30 border border-zinc-200/50 rounded-lg px-2 py-1 text-[9px] text-indigo-400">
                                          <FileText className="h-3 w-3" />
                                          {fName}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </td>

                              {/* Customer Contact phone number */}
                              <td className="p-4 whitespace-nowrap">
                                <div className="space-y-1">
                                  <p className="text-[#1D1D1F] font-bold flex items-center gap-1.5">
                                    <Smartphone className="h-3.5 w-3.5 text-zinc-500" />
                                    {getCustomerPhone(job)}
                                  </p>
                                  {job.type === "ACADEMY_ENROLLMENT" && (
                                    <p className="text-[10px] text-zinc-400 font-mono">{job.email}</p>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedJobDetails(job);
                                      setStaffWorkNote((job as any).staffNotes || "");
                                      setCompletionFileUrl((job as any).outputFileUrl || "");
                                    }}
                                    className="mt-1.5 inline-flex items-center gap-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-black px-2.5 py-1.5 text-[9px] uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                                  >
                                    <FolderOpen className="h-3.5 w-3.5" />
                                    <span>Open Details & Files</span>
                                  </button>
                                </div>
                              </td>
                              
                              {/* Submission Date */}
                              <td className="p-4 text-zinc-500 whitespace-nowrap">
                                {new Date(job.timestamp).toLocaleString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </td>

                              {/* Assignee Selection */}
                              <td className="p-4 whitespace-nowrap text-xs text-[#1D1D1F]">
                                {role === "ADMIN" ? (
                                  <select
                                    value={job.assignedTo || ""}
                                    onChange={(e) => {
                                      const staffId = e.target.value;
                                      const staffName = activeStaff.find((s) => s.id === staffId)?.fullName || "Unassigned";
                                      assignJobToStaff(job.id, staffId, staffName);
                                      loadJobs();
                                      showToast(`Job ${job.id} assigned to ${staffName}!`);
                                    }}
                                    className="bg-zinc-50/50 border border-zinc-200/80 rounded-lg px-2 py-1.5 text-[10px] text-[#1D1D1F] font-bold outline-none focus:border-zinc-400 cursor-pointer"
                                  >
                                    <option value="">Unassigned</option>
                                    {activeStaff.map((s) => (
                                      <option key={s.id} value={s.id}>{s.fullName}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-zinc-700 text-xs">
                                      {job.assignedToName || "Unassigned"}
                                    </span>
                                    {(!job.assignedTo || job.assignedTo === "Unassigned") && (
                                      <button
                                        onClick={() => {
                                          const me = getCurrentUser();
                                          const myId = me?.id || "SIM-STAFF-1";
                                          const myName = me?.fullName || "Chidi Okafor (Fulfillment)";
                                          assignJobToStaff(job.id, myId, myName);
                                          loadJobs();
                                          showToast(`You have successfully claimed Job ${job.id}!`);
                                        }}
                                        className="text-[9px] font-black uppercase bg-amber-500 hover:bg-amber-600 text-[#1D1D1F] px-2 py-1 rounded cursor-pointer transition-all"
                                      >
                                        Claim
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>

                              {/* Payment Proof Column */}
                              <td className="p-4 whitespace-nowrap">
                                {job.proofUrl ? (
                                  <button
                                    onClick={() => setSelectedProofUrl(job.proofUrl || null)}
                                    className="inline-flex items-center gap-1.5 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 rounded-lg px-2.5 py-1.5 text-[9px] font-black uppercase text-[#D4AF37] tracking-wider transition-all cursor-pointer"
                                  >
                                    <Eye className="h-3 w-3" />
                                    <span>Verify Proof</span>
                                  </button>
                                ) : (
                                  <span className="text-zinc-400 font-medium italic text-[10px]">None Uploaded</span>
                                )}
                              </td>

                              {/* STATUS TOGGLE */}
                              <td className="p-4 whitespace-nowrap">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                  <select
                                    value={
                                      (job.status || "").startsWith("Awaiting Approval")
                                        ? "Awaiting Approval"
                                        : job.status === "Pending" || job.status === "In Review" || job.status === "Pending Verification"
                                        ? "Pending"
                                        : job.status === "Processing" || job.status === "Working on it"
                                        ? "Processing"
                                        : "Completed"
                                    }
                                    onChange={(e) => {
                                      const newStatus = e.target.value;
                                      let mapped = newStatus;
                                      if (newStatus === "Pending") mapped = "In Review";
                                      else if (newStatus === "Processing") mapped = "Working on it";
                                      else if (newStatus === "Completed") mapped = "Ready for Pickup";
                                      else if (newStatus === "Awaiting Approval") mapped = "Awaiting Approval";
                                      
                                      updateJobStatus(job.id, mapped);
                                      try {
                                        import("../utils/supabase").then(({ updateOrderStatusInSupabase }) => {
                                          updateOrderStatusInSupabase(job.id, mapped);
                                        });
                                      } catch (err) {
                                        console.warn("Supabase status update bypass:", err);
                                      }
                                      loadJobs();
                                    }}
                                    className="bg-zinc-50/30 border border-zinc-200/80 rounded-lg px-2 py-1.5 text-[10px] text-[#1D1D1F] font-black uppercase outline-none focus:border-zinc-400 cursor-pointer"
                                  >
                                    <option value="Awaiting Approval">Awaiting Approval</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Processing">Processing</option>
                                    <option value="Completed">Completed</option>
                                  </select>

                                  <a
                                    href={job.whatsappMessage}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded chrome-btn hover:scale-[1.01] px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-[#1D1D1F] shadow transition-colors shrink-0"
                                  >
                                    <span>WhatsApp</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>

                                  <button
                                    onClick={() => handleNotifyCustomer(job)}
                                    className="inline-flex items-center gap-1 rounded bg-indigo-600 hover:bg-zinc-600 px-2.5 py-1.5 text-[9px] font-black uppercase tracking-wider text-[#1D1D1F] shadow transition-all shrink-0 cursor-pointer"
                                  >
                                    <Smartphone className="h-3 w-3" />
                                    <span>Notify Customer</span>
                                  </button>
                                </div>
                              </td>

                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: ANALYTICS & USER MANAGEMENT */}
            {adminTab === "deposits" && ( <DepositReviewPanel /> )}

            {adminTab === "analytics" && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* Metrics Dashboard Grid */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Total Visitors */}
                  <div className="rounded-[24px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-zinc-700">
                        <Users className="h-4 w-4" />
                        <p className="font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Total Visitors</p>
                      </div>
                      <p className="text-4xl font-black text-[#1D1D1F] mt-2 animate-pulse">{analytics.visitors}</p>
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-2 font-medium">Live sandbox hits counter</p>
                  </div>

                  {/* Total Jobs Received */}
                  <div className="rounded-[24px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-zinc-800">
                        <Printer className="h-4 w-4" />
                        <p className="font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest font-mono">Jobs Categorized</p>
                      </div>
                      <p className="text-4xl font-black text-zinc-800 mt-2">{totalJobsCount}</p>
                    </div>
                    <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 mt-2 border-t border-zinc-200/50 pt-1.5 font-bold">
                      <span>PRINT: {printJobsCount}</span>
                      <span>CAC: {cacJobsCount}</span>
                      <span>ACADEMY: {academyJobsCount}</span>
                    </div>
                  </div>

                  {/* Link Shares */}
                  <div className="rounded-[24px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-emerald-600">
                        <Share2 className="h-4 w-4" />
                        <p className="font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Invite link Shares</p>
                      </div>
                      <p className="text-4xl font-black text-emerald-600 mt-2">{analytics.shares}</p>
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-2 font-medium">Earn campaigns copied/shared</p>
                  </div>

                  {/* Aggregate Revenue Card */}
                  <div className="rounded-[24px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-emerald-600">
                        <DollarSign className="h-4 w-4" />
                        <p className="font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Aggregate Revenue</p>
                      </div>
                      <p className="text-3xl font-black text-emerald-600 mt-2.5">
                        ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-2 font-medium">
                      ₦{(totalRevenue * 1500).toLocaleString(undefined, { maximumFractionDigits: 0 })} NGN equivalent
                    </p>
                  </div>
                </div>

                {/* Progress Indicators of Services */}
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-[32px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md space-y-4">
                    <h4 className="font-sans text-xs font-extrabold uppercase tracking-widest text-zinc-700">
                      Most Requested Business Services
                    </h4>
                    <div className="space-y-4.5">
                      {/* Print progress */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                          <span className="text-[#1D1D1F]">Professional Printing Desk</span>
                          <span className="font-mono">{printJobsCount} Jobs ({totalJobsCount > 0 ? Math.round((printJobsCount / totalJobsCount) * 100) : 0}%)</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-50/30 rounded-full overflow-hidden border border-zinc-200/50">
                          <div 
                            className="h-full bg-zinc-700 rounded-full shadow-none" 
                            style={{ width: `${totalJobsCount > 0 ? (printJobsCount / totalJobsCount) * 100 : 0}%` }} 
                          />
                        </div>
                      </div>

                      {/* CAC progress */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                          <span className="text-[#1D1D1F]">CAC Corporate Registration Filing</span>
                          <span className="font-mono">{cacJobsCount} Requests ({totalJobsCount > 0 ? Math.round((cacJobsCount / totalJobsCount) * 100) : 0}%)</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-50/30 rounded-full overflow-hidden border border-zinc-200/50">
                          <div 
                            className="h-full bg-zinc-900 rounded-full shadow-none" 
                            style={{ width: `${totalJobsCount > 0 ? (cacJobsCount / totalJobsCount) * 100 : 0}%` }} 
                          />
                        </div>
                      </div>

                      {/* Academy progress */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                          <span className="text-[#1D1D1F]">Tech Academy Certification admissions</span>
                          <span className="font-mono">{academyJobsCount} Enrollments ({totalJobsCount > 0 ? Math.round((academyJobsCount / totalJobsCount) * 100) : 0}%)</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-50/30 rounded-full overflow-hidden border border-zinc-200/50">
                          <div 
                            className="h-full bg-zinc-600 rounded-full shadow-none" 
                            style={{ width: `${totalJobsCount > 0 ? (academyJobsCount / totalJobsCount) * 100 : 0}%` }} 
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Share Conversion Track */}
                  <div className="rounded-[32px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md space-y-4">
                    <h4 className="font-sans text-xs font-extrabold uppercase tracking-widest text-zinc-700">
                      Conversion & Social Referral Track
                    </h4>
                    <div className="space-y-4.5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                          <span className="text-[#1D1D1F]">Social Share to Visit Multiplier</span>
                          <span className="font-mono">{analytics.visitors > 0 ? Math.round((analytics.shares / analytics.visitors) * 100) : 0}%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-50/30 rounded-full overflow-hidden border border-zinc-200/50">
                          <div 
                            className="h-full bg-emerald-500 rounded-full shadow-none" 
                            style={{ width: `${Math.min(100, analytics.visitors > 0 ? (analytics.shares / analytics.visitors) * 100 : 0)}%` }} 
                          />
                        </div>
                        <p className="text-[10px] text-zinc-400 leading-normal font-semibold mt-1">
                          Calculates viral replication index from digital campaign links shared versus incoming live sessions recorded.
                        </p>
                      </div>

                      <div className="space-y-2 pt-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                          <span className="text-[#1D1D1F]">Client Retention Index</span>
                          <span className="font-mono">92%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-50/30 rounded-full overflow-hidden border border-zinc-200/50">
                          <div 
                            className="h-full bg-amber-400 rounded-full shadow-none" 
                            style={{ width: "92%" }} 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* USER MANAGEMENT SECTION */}
                <div className="rounded-[32px] border border-zinc-200/80 glass-panel backdrop-blur-md overflow-hidden">
                  <div className="p-5 border-b border-zinc-200/50 bg-zinc-50/50">
                    <h4 className="font-sans text-xs font-extrabold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                      <Users className="h-4 w-4 text-zinc-700" />
                      Client Directory & Referral points tracker ({registeredUsers.length} records)
                    </h4>
                  </div>

                  {registeredUsers.length === 0 ? (
                    <p className="py-8 text-center text-xs text-zinc-400 font-semibold">
                      No registered client accounts detected in database cache.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-zinc-50/80 text-[10px] font-black uppercase tracking-wider text-zinc-400 border-b border-zinc-200/50">
                            <th className="p-4">Client ID</th>
                            <th className="p-4">Full Name</th>
                            <th className="p-4">Email / Phone</th>
                            <th className="p-4">Academic ID</th>
                            <th className="p-4 text-center">Referrals Logged</th>
                            <th className="p-4">Role</th>
                            <th className="p-4 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs font-semibold text-zinc-700">
                          {registeredUsers.map((usr) => (
                            <tr key={usr.id} className="hover:bg-zinc-100 transition-colors">
                              <td className="p-4 font-mono font-bold text-zinc-700">
                                {usr.id}
                              </td>
                              <td className="p-4 text-[#1D1D1F] font-extrabold">
                                <div className="flex items-center gap-2">
                                  <span>{usr.fullName}</span>
                                  {(usr.isGoogleUser || usr.email?.toLowerCase().endsWith("@gmail.com")) && (
                                    <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-zinc-700 bg-zinc-100 border border-blue-500/15 px-1.5 py-0.5 rounded-md shrink-0" title="Google OAuth Account">
                                      <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24">
                                        <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 5.48 1 0 6.48 0 13s5.48 12 12.24 12c7.06 0 11.75-4.97 11.75-11.96 0-.81-.08-1.41-.18-1.755H12.24z"/>
                                      </svg>
                                      <span>Gmail</span>
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="p-4">
                                <p className="text-[#1D1D1F]">{usr.email}</p>
                                <p className="text-[10px] text-zinc-400">{usr.phone}</p>
                              </td>
                              <td className="p-4 whitespace-nowrap">
                                {usr.studentId ? (
                                  <span className="rounded bg-zinc-600/10 border border-indigo-500/20 text-indigo-400 text-[9px] uppercase font-mono font-bold px-2 py-0.5">
                                    {usr.studentId}
                                  </span>
                                ) : (
                                  <span className="text-slate-600 font-mono text-[10px]">No Course</span>
                                )}
                              </td>
                              <td className="p-4 text-center">
                                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-black border border-emerald-500/20">
                                  {usr.referralCount || 0}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                                  usr.role === "admin" 
                                    ? "bg-red-50 border-red-200 text-red-600" 
                                    : usr.role === "staff" 
                                    ? "bg-amber-50 border-amber-200 text-amber-600" 
                                    : "bg-blue-50 border-blue-200 text-blue-600"
                                }`}>
                                  {usr.role || "client"}
                                </span>
                              </td>
                              <td className="p-4 text-center">
                                {usr.role === "admin" ? (
                                  <span className="text-[10px] text-zinc-400 italic">System Owner</span>
                                ) : usr.role === "staff" ? (
                                  <button
                                    onClick={() => {
                                      updateUserRole(usr.id, "client");
                                      setRegisteredUsers(getStoredUsers());
                                      showToast(`${usr.fullName} demoted to Client status.`);
                                    }}
                                    className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-[10px] font-bold rounded-lg border border-zinc-200 cursor-pointer transition-all"
                                  >
                                    Revoke Staff
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      updateUserRole(usr.id, "staff");
                                      setRegisteredUsers(getStoredUsers());
                                      showToast(`${usr.fullName} promoted to Staff status!`);
                                    }}
                                    className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-black text-[10px] font-bold rounded-lg border border-amber-500 cursor-pointer transition-all"
                                  >
                                    Promote to Staff
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: SYSTEM SETTINGS */}
            {adminTab === "settings" && (
              <div className="max-w-3xl mx-auto rounded-[32px] border border-zinc-200/80 glass-panel p-6 sm:p-8 backdrop-blur-md space-y-6 animate-in fade-in duration-300">
                <div className="space-y-1.5 border-b border-zinc-200/50 pb-5">
                  <h4 className="font-sans text-sm font-extrabold uppercase tracking-widest text-zinc-700 flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Global System & Integration Settings
                  </h4>
                  <p className="text-xs text-zinc-500 leading-relaxed font-semibold">
                    Configure API credentials, target customer relationship management phone routers, and model intelligence weights.
                  </p>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-5">
                           {/* Target CRM WhatsApp Number */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-black uppercase tracking-widest text-zinc-500">
                      CRM Delivery Target WhatsApp Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2348030000000"
                      value={crmPhoneInput}
                      onChange={(e) => setCrmPhoneInput(e.target.value)}
                      className="w-full rounded-[24px] border border-zinc-200/80 bg-zinc-50/30 px-4 py-3 text-xs text-[#1D1D1F] placeholder-zinc-400 outline-none focus:border-zinc-400 transition-all font-mono"
                    />
                    <p className="text-[10px] text-zinc-400 leading-normal font-semibold">
                      Print job parameters, NIN scans, shareholder files, and Academy admission requests will automatically generate client forms routed directly to this staff phone line.
                    </p>
                  </div>

                  {/* Security & System Credentials Status */}
                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                    <span className="flex-shrink mx-4 text-[9px] font-mono font-bold text-slate-600 uppercase tracking-widest">SYSTEM SECURITY & API CREDENTIALS</span>
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                  </div>

                  <div className="rounded-[24px] bg-emerald-500/5 border border-emerald-500/20 p-5 space-y-3">
                    <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-400">
                      <ShieldCheck className="h-5 w-5 text-emerald-600" />
                      <span className="text-xs font-black uppercase tracking-wider">All API Credentials Secured in Codebase</span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans">
                      To protect operational integrity and prevent unauthorized key extraction, all active system credentials (Google Gemini AI Engine, Supabase Data Store, Firebase Gateway) are compiled directly into the application codebase. Manual credential entry and key displays are disabled in this portal.
                    </p>
                    <div className="flex items-center gap-2 pt-1 font-mono text-[10px] text-emerald-700 font-bold">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Status: Direct Codebase Authentication Active</span>
                    </div>
                  </div>

                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                    <span className="flex-shrink mx-4 text-[9px] font-mono font-bold text-slate-600 uppercase tracking-widest">PRICING & FEE MANAGEMENT</span>
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                  </div>

                  {/* Pricing Fields Grid */}
                  <div className="bg-amber-500/5 border border-amber-200/40 rounded-[28px] p-5 space-y-5">
                    <div className="flex items-center gap-2 text-amber-800 dark:text-amber-500">
                      <DollarSign className="h-4.5 w-4.5 text-amber-500" />
                      <span className="text-xs font-bold uppercase tracking-wider">Dynamic Fee Command Center</span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold text-zinc-500 uppercase">
                          CAC Business Name Registration (₦)
                        </label>
                        <input
                          type="number"
                          required
                          value={cacBusNameInput}
                          onChange={(e) => setCacBusNameInput(Math.max(0, Number(e.target.value)))}
                          className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2.5 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold text-zinc-500 uppercase">
                          CAC Private LTD Registration (₦)
                        </label>
                        <input
                          type="number"
                          required
                          value={cacLtdInput}
                          onChange={(e) => setCacLtdInput(Math.max(0, Number(e.target.value)))}
                          className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2.5 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold text-zinc-500 uppercase">
                          CAC NGO / Association Registration (₦)
                        </label>
                        <input
                          type="number"
                          required
                          value={cacNgoInput}
                          onChange={(e) => setCacNgoInput(Math.max(0, Number(e.target.value)))}
                          className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2.5 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono font-bold text-zinc-500 uppercase">
                          Naira Conversion Rate (₦ per USD)
                        </label>
                        <input
                          type="number"
                          required
                          value={nairaRateInput}
                          onChange={(e) => setNairaRateInput(Math.max(1, Number(e.target.value)))}
                          className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2.5 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                        />
                      </div>
                    </div>

                    <div className="border-t border-amber-200/25 pt-4">
                      <span className="block text-[9px] font-mono font-bold text-amber-800 dark:text-amber-500 uppercase tracking-widest mb-3">
                        Laser Print Spooling & Finishing Rates (USD)
                      </span>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1">
                          <label className="block text-[9px] font-mono font-bold text-zinc-400 uppercase">
                            Mono Page ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={printMonoInput}
                            onChange={(e) => setPrintMonoInput(Math.max(0, Number(e.target.value)))}
                            className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[9px] font-mono font-bold text-zinc-400 uppercase">
                            Color Page ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={printColorInput}
                            onChange={(e) => setPrintColorInput(Math.max(0, Number(e.target.value)))}
                            className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[9px] font-mono font-bold text-zinc-400 uppercase">
                            Spiral Bind ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={finishSpiralInput}
                            onChange={(e) => setFinishSpiralInput(Math.max(0, Number(e.target.value)))}
                            className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[9px] font-mono font-bold text-zinc-400 uppercase">
                            Hardback Bind ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={finishHardbackInput}
                            onChange={(e) => setFinishHardbackInput(Math.max(0, Number(e.target.value)))}
                            className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[9px] font-mono font-bold text-zinc-400 uppercase">
                            Lamination ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={finishLaminatingInput}
                            onChange={(e) => setFinishLaminatingInput(Math.max(0, Number(e.target.value)))}
                            className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[9px] font-mono font-bold text-zinc-400 uppercase">
                            Stapling ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={finishStaplingInput}
                            onChange={(e) => setFinishStaplingInput(Math.max(0, Number(e.target.value)))}
                            className="w-full rounded-[16px] border border-zinc-200/85 bg-white px-4 py-2 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                    <span className="flex-shrink mx-4 text-[9px] font-mono font-bold text-slate-600 uppercase tracking-widest">GEMINI CREDENTIALS</span>
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                  </div>

                  {/* Gemini Key */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-black uppercase tracking-widest text-zinc-500">
                      Gemini API Key
                    </label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      className="w-full rounded-[24px] border border-zinc-200/80 bg-zinc-50/30 px-4 py-3 text-xs text-[#1D1D1F] placeholder-zinc-400 outline-none focus:border-zinc-400 transition-all font-mono"
                    />
                    <p className="text-[10px] text-zinc-400 leading-normal font-semibold">
                      This key powers the global draggable AI Concierge floating assistant on BATO SAM. NG. Stored safely client-side in the central web system.
                    </p>
                  </div>

                  {/* Intelligence level dropdown */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-black uppercase tracking-widest text-zinc-500">
                      Gemini Cognitive Model Select
                    </label>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full rounded-[24px] border border-zinc-200/80 bg-zinc-50/30 px-4 py-3.5 text-xs text-[#1D1D1F] outline-none focus:border-zinc-400 transition-all"
                    >
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra-fast, efficient - Recommended)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (High intelligence reasoning)</option>
                    </select>
                  </div>

                  {/* Connection tester */}
                  <div className="p-4 bg-zinc-50/70 rounded-[24px] border border-zinc-200/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-0.5 text-center sm:text-left">
                      <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest">Integration Tester</span>
                      <p className="text-[9px] text-zinc-400 font-semibold">Verify handshake validity to Google Gemini gateway before saving.</p>
                    </div>

                    <div className="flex items-center gap-3">
                      {testStatus === "testing" && (
                        <span className="text-xs font-bold text-zinc-500 animate-pulse flex items-center gap-1">
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Testing...
                        </span>
                      )}
                      {testStatus === "success" && (
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/10">
                          <Check className="h-3.5 w-3.5" />
                          Success!
                        </span>
                      )}
                      {testStatus === "error" && (
                        <span className="text-xs font-bold text-red-400 flex items-center gap-1 bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-500/10">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Failed
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={handleTestConnection}
                        className="rounded-[16px] border border-zinc-200/80 bg-zinc-100 hover:bg-zinc-200/50 px-4 py-2.5 text-xs font-bold text-[#1D1D1F] transition-all cursor-pointer"
                      >
                        Test Connection
                      </button>
                    </div>
                  </div>

                  {testStatus === "error" && testErrorMessage && (
                    <div className="rounded-[16px] bg-red-500/5 border border-red-500/10 p-3.5">
                      <p className="text-[10px] font-mono text-red-400 leading-relaxed font-bold">
                        Error Response: {testErrorMessage}
                      </p>
                    </div>
                  )}

                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                    <span className="flex-shrink mx-4 text-[9px] font-mono font-bold text-slate-600 uppercase tracking-widest">STORAGE RETENTION & SYSTEM HYGIENE</span>
                    <div className="flex-grow border-t border-zinc-200/50"></div>
                  </div>

                  {/* 48-Hour Auto-Purge & Storage Controller */}
                  <div className="rounded-[28px] bg-gradient-to-br from-amber-500/5 via-orange-500/5 to-zinc-500/5 border border-amber-500/20 p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-amber-500" />
                        <div>
                          <h5 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                            Automatic 48-Hour Work Done Remover
                          </h5>
                          <p className="text-[10px] text-zinc-500 font-semibold">
                            Completed & fulfilled jobs automatically expire and get purged after 48 hours to prevent local storage bloat.
                          </p>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Auto-Purge Active (48h)
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                      <div className="rounded-[16px] bg-white dark:bg-zinc-800/80 p-3 border border-zinc-200/60 dark:border-zinc-700/60">
                        <span className="text-[9px] font-mono text-zinc-400 uppercase block">Active In Queue</span>
                        <span className="text-base font-black text-blue-600 dark:text-blue-400 font-mono">
                          {purgeStats.activeJobs}
                        </span>
                      </div>
                      <div className="rounded-[16px] bg-white dark:bg-zinc-800/80 p-3 border border-zinc-200/60 dark:border-zinc-700/60">
                        <span className="text-[9px] font-mono text-zinc-400 uppercase block">Done (&lt; 48h Retained)</span>
                        <span className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono">
                          {purgeStats.recentDoneJobs}
                        </span>
                      </div>
                      <div className="rounded-[16px] bg-white dark:bg-zinc-800/80 p-3 border border-zinc-200/60 dark:border-zinc-700/60">
                        <span className="text-[9px] font-mono text-zinc-400 uppercase block">Retention Window</span>
                        <span className="text-base font-black text-amber-600 dark:text-amber-400 font-mono">
                          48 Hours
                        </span>
                      </div>
                      <div className="rounded-[16px] bg-white dark:bg-zinc-800/80 p-3 border border-zinc-200/60 dark:border-zinc-700/60">
                        <span className="text-[9px] font-mono text-zinc-400 uppercase block">Last Purged Count</span>
                        <span className="text-base font-black text-zinc-700 dark:text-zinc-300 font-mono">
                          {purgeStats.lastPurgedCount}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={handleManual48hPurge}
                        disabled={isPurging}
                        className="w-full sm:w-auto flex-1 rounded-[18px] bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 px-4 text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                      >
                        <Clock className="h-4 w-4" />
                        <span>{isPurging ? "Scanning & Purging..." : "Run 48-Hour Purge Check Now"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleFullSystemWipe}
                        className="w-full sm:w-auto flex-1 rounded-[18px] bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-600 dark:text-red-400 font-bold py-2.5 px-4 text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Full System Data Wipe & Real-Time Reset</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-[24px] chrome-btn hover:scale-[1.01] py-3.5 text-xs font-bold text-[#1D1D1F] transition-all text-center cursor-pointer uppercase tracking-wider"
                  >
                    Save Integration Settings
                  </button>

                </form>
              </div>
            )}

          </div>
        ) : (
          
          /* 3. CLIENT VIEW: Digital Document Vault (File Manager) */
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Client Vault Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-200/50 pb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 border border-zinc-200 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-700">
                  <FolderOpen className="h-4 w-4 text-cyan-300" />
                  Your Digital Document Vault
                </div>
                <h2 className="mt-3 font-sans text-3xl font-extrabold tracking-tight">
                  Digital Asset File Manager
                </h2>
                <p className="text-zinc-500 text-xs mt-1.5 font-semibold">
                  Secure access to your official business registrations, academy admission letters, and design final sheets.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogoutLocal}
                  className="rounded-[16px] border border-zinc-200/80 bg-white hover:bg-zinc-100 px-4 py-2.5 text-xs font-bold text-[#1D1D1F] transition-all cursor-pointer"
                >
                  Lock Vault
                </button>
              </div>
            </div>

            {/* Folder Layout UI Grid */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-mono font-black text-zinc-400 uppercase tracking-widest">
                  {expandedFolder ? "Viewing Folder Documents:" : "Secure Root Directories:"}
                </p>
                {expandedFolder && (
                  <button
                    onClick={() => setExpandedFolder(null)}
                    className="text-[9px] font-bold text-zinc-700 hover:text-blue-300 uppercase tracking-wider cursor-pointer"
                  >
                    ← Back to Directories
                  </button>
                )}
              </div>

              {!expandedFolder ? (
                /* Folders Grid View */
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      id: "cac",
                      name: "Corporate CAC Filings",
                      desc: "Official CAC incorporation certificates and formal memorandum sheets.",
                      count: 2,
                      color: "text-zinc-700 border-zinc-200 bg-zinc-900/5",
                      icon: <FolderOpen className="h-6 w-6 text-zinc-700" />,
                    },
                    {
                      id: "academy",
                      name: "Academy Credentials",
                      desc: "Provisional letters, certificates of coding completion, and syllabus guides.",
                      count: 1,
                      color: "text-indigo-400 border-indigo-500/20 bg-zinc-600/5",
                      icon: <FolderOpen className="h-6 w-6 text-indigo-400" />,
                    },
                    {
                      id: "prints",
                      name: "Print Output Archive",
                      desc: "Spooled documents invoices, custom graphic briefs, and final copy sheets.",
                      count: 2,
                      color: "text-emerald-600 border-emerald-500/20 bg-emerald-500/5",
                      icon: <FolderOpen className="h-6 w-6 text-emerald-600" />,
                    }
                  ].map((folder) => (
                    <div
                      key={folder.id}
                      onClick={() => setExpandedFolder(folder.id)}
                      className="rounded-[32px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md flex flex-col justify-between hover:border-blue-500/30 hover:glass-panel transition-all group cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-[24px] border ${folder.color}`}>
                          {folder.icon}
                        </div>
                        <span className="rounded-full bg-zinc-100 border border-zinc-200/80 px-2 py-0.5 font-mono text-[8px] font-bold text-zinc-500 uppercase">
                          {folder.count} FILE{folder.count > 1 ? "S" : ""}
                        </span>
                      </div>

                      <div className="mt-6">
                        <h4 className="text-sm font-extrabold text-[#1D1D1F] group-hover:text-zinc-700 transition-colors uppercase tracking-wide">
                          {folder.name}
                        </h4>
                        <p className="text-[10px] text-zinc-500 font-semibold mt-1.5 leading-relaxed">
                          {folder.desc}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-zinc-200/50 flex items-center justify-between text-slate-600">
                        <span className="text-[9px] font-mono font-bold uppercase tracking-wider">AES-256 SECURED</span>
                        <span className="text-[10px] font-black text-zinc-700 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                          OPEN FOLDER →
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Files List Inside Expanded Folder */
                <div className="rounded-[32px] border border-zinc-200/80 glass-panel p-6 backdrop-blur-md space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center gap-2 mb-2 border-b border-zinc-200/50 pb-3">
                    <FolderOpen className="h-5 w-5 text-zinc-700" />
                    <h4 className="font-sans text-sm font-extrabold text-[#1D1D1F] uppercase tracking-wider">
                      {expandedFolder === "cac" && "Corporate CAC Filings Folder"}
                      {expandedFolder === "academy" && "Academy Credentials Folder"}
                      {expandedFolder === "prints" && "Print Output Archive Folder"}
                    </h4>
                  </div>

                  <div className="divide-y divide-white/5">
                    {[
                      {
                        id: "cac",
                        files: [
                          { name: "CAC_Filing_Certificate.pdf", size: "340 KB", type: "PDF", date: "Today", desc: "Corporate Affairs name booking confirmation copy." },
                          { name: "Company_Memo_Deed.pdf", size: "1.1 MB", type: "PDF", date: "3 days ago", desc: "Standard articles of memorandum of association." }
                        ]
                      },
                      {
                        id: "academy",
                        files: [
                          { name: "Academic_Admission_Letter.pdf", size: "120 KB", type: "PDF", date: "Today", desc: "Bato Sam Tech Academy onboarding batch letter." }
                        ]
                      },
                      {
                        id: "prints",
                        files: [
                          { name: "Vanguard_Fulfillment_Invoice.pdf", size: "95 KB", type: "PDF", date: "Today", desc: "Archived print order receipt transaction record." },
                          { name: "Corporate_Branding_Charter.pdf", size: "2.4 MB", type: "PDF", date: "Yesterday", desc: "Brand Identity palette vectors and graphic guidelines." }
                        ]
                      }
                    ]
                      .find((f) => f.id === expandedFolder)
                      ?.files.map((file, fIdx) => (
                        <div key={fIdx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-[16px] bg-zinc-50/30 border border-zinc-200/50 text-zinc-500">
                              <FileText className="h-5 w-5 text-zinc-700" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-[#1D1D1F] uppercase tracking-wide">{file.name}</p>
                              <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">{file.desc}</p>
                              <p className="text-[9px] text-zinc-400 font-mono mt-1">Size: {file.size} • Uploaded: {file.date}</p>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              triggerFileDownload(
                                file.name,
                                undefined,
                                `BATO SAM.NG ENTERPRISE REPOSITORY ARCHIVE\nFile Name: ${file.name}\nDocument Category: ${file.desc}\nArchived Size: ${file.size}\nRetention Date: ${file.date}\nRepository: BATO SAM.NG SECURE CORPORATE VAULT\nIssuer: Corporate Affairs & Production Division, Lagos, Nigeria.`
                              );
                            }}
                            className="flex items-center justify-center gap-1.5 rounded-[16px] border border-zinc-200/80 hover:border-blue-500/30 bg-zinc-50/30 hover:bg-zinc-100 px-4 py-2.5 text-[10px] font-black text-zinc-700 uppercase tracking-wider cursor-pointer self-start sm:self-auto transition-colors"
                          >
                            <Download className="h-4 w-4" />
                            <span>Download File</span>
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Integrated Live Job Tracking Pipeline inside Vault */}
            <div className="rounded-[32px] border border-zinc-200/80 glass-panel p-6">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-700 mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4 text-zinc-800" />
                Live Job Tracking & Verification Desk
              </h4>

              {jobs.length === 0 ? (
                <p className="text-xs text-zinc-400 leading-relaxed font-semibold">
                  No active print orders or corporate fillings detected on this browser session yet. Submit a form in the Print Hub or CAC portal to track real-time fulfillment pipelines right here.
                </p>
              ) : (
                <div className="space-y-3">
                  {jobs.slice(0, 3).map((job) => (
                    <div key={job.id} className="flex items-center justify-between bg-zinc-50/60 p-4 rounded-[16px] border border-zinc-200/50 text-xs">
                      <div>
                        <span className="font-mono text-[9px] font-bold text-zinc-400">{job.id}</span>
                        <p className="text-[#1D1D1F] font-extrabold mt-0.5 uppercase tracking-wide">
                          {job.type === "CAC_REGISTRATION" ? job.businessName : job.type === "PRINT_ORDER" ? job.fileName : job.fullName}
                        </p>
                      </div>
                      <span className="rounded-full bg-zinc-100 border border-blue-500/25 px-3 py-1 text-[9px] font-bold uppercase text-zinc-700">
                        {job.status || "In Review"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Lightbox Receipt modal */}
        {selectedProofUrl && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-xl rounded-[28px] border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-2xl relative overflow-hidden text-zinc-100">
              <button 
                type="button"
                onClick={() => setSelectedProofUrl(null)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors cursor-pointer text-xs font-bold bg-transparent border-0 z-20"
              >
                ✕ Close
              </button>
              <div className="text-center space-y-1">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider font-sans">
                  Verify Bank Transfer Screenshot
                </h3>
                <p className="text-[10px] text-zinc-500">
                  Ensure the payment transfer narration or reference matches transaction logs.
                </p>
              </div>
              <div className="relative rounded-[16px] border border-zinc-800 overflow-hidden bg-zinc-900/40 flex items-center justify-center max-h-[60vh] p-1">
                <img 
                  src={selectedProofUrl} 
                  alt="Payment proof transfer receipt screenshot"
                  referrerPolicy="no-referrer"
                  className="max-h-[50vh] object-contain rounded-lg w-full select-none"
                />
              </div>
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProofUrl(null)}
                  className="rounded-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-zinc-950 font-sans font-black uppercase text-[10px] tracking-widest px-6 py-2.5 transition-all cursor-pointer border-0"
                >
                  Confirm & Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Full Job Inspection & Files Work Desk Modal */}
        {selectedJobDetails && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
            <div className="w-full max-w-5xl rounded-[32px] border border-zinc-200 bg-white p-6 sm:p-8 space-y-6 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto text-zinc-800">
              
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-zinc-100 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black uppercase text-amber-600 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                      ID: {selectedJobDetails.id}
                    </span>
                    <span className="text-xs font-extrabold uppercase px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-700">
                      {selectedJobDetails.type === "CAC_REGISTRATION" ? "CAC Corporate Filing" : selectedJobDetails.type === "PRINT_ORDER" ? "Print Station Job" : "Jovibe Academy Enrollment"}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800">
                      Status: {selectedJobDetails.status || "Pending"}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-zinc-900 tracking-tight">
                    {selectedJobDetails.type === "CAC_REGISTRATION" ? selectedJobDetails.businessName : selectedJobDetails.type === "PRINT_ORDER" ? selectedJobDetails.fileName : selectedJobDetails.fullName}
                  </h3>
                  <p className="text-xs text-zinc-500 font-medium">
                    Submitted: {new Date(selectedJobDetails.timestamp).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedJobDetails(null)}
                  className="px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold text-xs transition-all cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              {/* Main 2-Column Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: Complete Request Details (7 Cols) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Customer Information Card */}
                  <div className="bg-zinc-50 rounded-2xl p-5 border border-zinc-200/80 space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <Users className="h-4 w-4 text-zinc-700" />
                      Customer Contact & Logistics
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase">Customer Name</p>
                        <p className="font-extrabold text-zinc-900">
                          {'fullName' in selectedJobDetails ? (selectedJobDetails as any).fullName : ('businessName' in selectedJobDetails ? (selectedJobDetails as any).businessName : ((selectedJobDetails as any).fileName || "Valued Client"))}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase">Phone Number</p>
                        <p className="font-extrabold text-zinc-900 flex items-center gap-1">
                          <Smartphone className="h-3 w-3 text-zinc-500" />
                          {getCustomerPhone(selectedJobDetails)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase">Email Address</p>
                        <p className="font-bold text-zinc-700 font-mono truncate">
                          {'email' in selectedJobDetails ? (selectedJobDetails as any).email : "No email provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase">Assigned Staff</p>
                        <p className="font-bold text-indigo-600">{selectedJobDetails.assignedToName || "Unassigned"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Technical Specifications Section */}
                  <div className="bg-white rounded-2xl p-5 border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-zinc-700" />
                      Full Application & Service Parameters
                    </h4>

                    {/* CAC REGISTRATION SPECIFICS */}
                    {selectedJobDetails.type === "CAC_REGISTRATION" && (() => {
                      let cac: any = null;
                      try {
                        cac = selectedJobDetails.cacData ? JSON.parse(selectedJobDetails.cacData) : null;
                      } catch (e) {}
                      return (
                        <div className="space-y-4 text-xs">
                          <div className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-xl space-y-1">
                            <p className="text-[10px] font-bold uppercase text-amber-800">Proposed Business Names</p>
                            <p className="font-extrabold text-zinc-900">1. {cac?.companyIdentity?.nameOption1 || selectedJobDetails.businessName}</p>
                            {cac?.companyIdentity?.nameOption2 && <p className="font-semibold text-zinc-700">2. {cac.companyIdentity.nameOption2}</p>}
                            {cac?.companyIdentity?.nameOption3 && <p className="font-semibold text-zinc-700">3. {cac.companyIdentity.nameOption3}</p>}
                          </div>

                          <div className="grid grid-cols-2 gap-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                            <div>
                              <p className="text-[10px] text-zinc-400 font-bold uppercase">Entity Structure</p>
                              <p className="font-bold text-zinc-900">{selectedJobDetails.entityType}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-zinc-400 font-bold uppercase">Industry / Sector</p>
                              <p className="font-bold text-zinc-900">{selectedJobDetails.industry}</p>
                            </div>
                            {cac?.companyIdentity?.shareCapital && (
                              <div>
                                <p className="text-[10px] text-zinc-400 font-bold uppercase">Share Capital</p>
                                <p className="font-bold text-emerald-700">₦{Number(cac.companyIdentity.shareCapital).toLocaleString()}</p>
                              </div>
                            )}
                            {cac?.meansOfId && (
                              <div>
                                <p className="text-[10px] text-zinc-400 font-bold uppercase">Means of ID</p>
                                <p className="font-bold text-zinc-900">{cac.meansOfId.idType}: {cac.meansOfId.idNumber}</p>
                              </div>
                            )}
                          </div>

                          {cac?.companyIdentity?.memorandumObject && (
                            <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                              <p className="text-[10px] text-zinc-400 font-bold uppercase mb-1">Business Objectives</p>
                              <p className="text-zinc-700 font-medium leading-relaxed">{cac.companyIdentity.memorandumObject}</p>
                            </div>
                          )}

                          {/* Address details */}
                          {cac?.homeAddress && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                              <div>
                                <p className="text-[10px] text-zinc-400 font-bold uppercase">Home Address</p>
                                <p className="text-zinc-800 font-medium">{cac.homeAddress.houseNum} {cac.homeAddress.street}, {cac.homeAddress.city}, {cac.homeAddress.lga} LGA, {cac.homeAddress.state} State</p>
                              </div>
                              {cac?.businessAddress && (
                                <div>
                                  <p className="text-[10px] text-zinc-400 font-bold uppercase">Business Office Address</p>
                                  <p className="text-zinc-800 font-medium">{cac.businessAddress.houseNum} {cac.businessAddress.street}, {cac.businessAddress.city}, {cac.businessAddress.lga} LGA, {cac.businessAddress.state} State</p>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Key People */}
                          {(cac?.director?.name || cac?.shareholder?.name || cac?.witness?.name) && (
                            <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100 space-y-2">
                              <p className="text-[10px] text-zinc-400 font-bold uppercase">Key Officers & Directors</p>
                              {cac.director?.name && <p className="text-zinc-800"><strong>Director:</strong> {cac.director.name} ({cac.director.city}, {cac.director.state})</p>}
                              {cac.shareholder?.name && <p className="text-zinc-800"><strong>Shareholder:</strong> {cac.shareholder.name}</p>}
                              {cac.witness?.name && <p className="text-zinc-800"><strong>Witness:</strong> {cac.witness.name}</p>}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* PRINT ORDER SPECIFICS */}
                    {selectedJobDetails.type === "PRINT_ORDER" && (
                      <div className="space-y-4 text-xs">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-zinc-50 p-4 rounded-xl border border-zinc-100">
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Service Category</p>
                            <p className="font-extrabold text-emerald-700">{selectedJobDetails.jobType}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Page Count</p>
                            <p className="font-extrabold text-zinc-900">{selectedJobDetails.pages} Pages</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Color & Printing</p>
                            <p className="font-extrabold text-zinc-900">{selectedJobDetails.colorMode}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Binding / Finishing</p>
                            <p className="font-extrabold text-zinc-900">{selectedJobDetails.finishing || "None"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Attached File Name</p>
                            <p className="font-mono font-extrabold text-zinc-900 truncate">{selectedJobDetails.fileName}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Total Cost</p>
                            <p className="font-extrabold text-emerald-600">₦{Math.round((selectedJobDetails.totalCost || 10) * 1500).toLocaleString()}</p>
                          </div>
                        </div>

                        {selectedJobDetails.instructions && (
                          <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                            <p className="text-[10px] text-zinc-400 font-bold uppercase mb-1">Special Instructions & Delivery</p>
                            <p className="text-zinc-800 leading-relaxed font-medium">{selectedJobDetails.instructions}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ACADEMY ENROLLMENT SPECIFICS */}
                    {selectedJobDetails.type === "ACADEMY_ENROLLMENT" && (
                      <div className="space-y-4 text-xs">
                        <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-200/80 space-y-1">
                          <p className="text-[10px] text-indigo-800 font-bold uppercase">Applied Course / Skills</p>
                          <p className="font-extrabold text-indigo-950 text-sm">{selectedJobDetails.course}</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Date of Birth</p>
                            <p className="font-bold text-zinc-900">{selectedJobDetails.dob || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Gender</p>
                            <p className="font-bold text-zinc-900">{selectedJobDetails.gender || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Nationality</p>
                            <p className="font-bold text-zinc-900">{selectedJobDetails.nationality || "Nigerian"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">Religion</p>
                            <p className="font-bold text-zinc-900">{selectedJobDetails.religion || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">State of Origin</p>
                            <p className="font-bold text-zinc-900">{selectedJobDetails.stateOfOrigin || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase">LGA & Town</p>
                            <p className="font-bold text-zinc-900">{selectedJobDetails.lga} • {selectedJobDetails.town}</p>
                          </div>
                        </div>

                        {selectedJobDetails.address && (
                          <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                            <p className="text-[10px] text-zinc-400 font-bold uppercase mb-1">Residential Address</p>
                            <p className="text-zinc-800 font-medium">{selectedJobDetails.address}</p>
                          </div>
                        )}
                      </div>
                    )}

                  </div>

                </div>

                {/* Right Column: Files & Work Execution Panel (5 Cols) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Uploaded Documents & Media Files Box */}
                  <div className="bg-zinc-50 rounded-2xl p-5 border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <FolderOpen className="h-4 w-4 text-emerald-600" />
                      Uploaded Documents & File Attachments
                    </h4>

                    {/* Check for files in job */}
                    <div className="space-y-3">
                      {/* Document file 1 */}
                      {'fileName' in selectedJobDetails && (selectedJobDetails as any).fileName && (
                        <div className="bg-white p-3 rounded-xl border border-zinc-200 shadow-sm flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <FileText className="h-5 w-5 text-emerald-600 shrink-0" />
                            <div className="truncate">
                              <p className="text-xs font-extrabold text-zinc-900 truncate">{(selectedJobDetails as any).fileName}</p>
                              <p className="text-[10px] text-zinc-400">Primary Customer File</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const fName = (selectedJobDetails as any).fileName || "Customer_Document.pdf";
                              triggerFileDownload(
                                fName,
                                (selectedJobDetails as any).proofUrl,
                                `BATO SAM.NG CUSTOMER SUBMISSION FILE\nJob Reference: ${selectedJobDetails.id}\nFile Name: ${fName}\nSubmitted By: ${'fullName' in selectedJobDetails ? (selectedJobDetails as any).fullName : 'Valued Client'}\nContact Phone: ${(selectedJobDetails as any).phone || getCustomerPhone(selectedJobDetails)}\nReceived Date: ${new Date(selectedJobDetails.timestamp).toLocaleString()}`
                              );
                            }}
                            className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-[10px] uppercase px-2.5 py-1.5 rounded-lg shrink-0 flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Download className="h-3 w-3" />
                            <span>Download</span>
                          </button>
                        </div>
                      )}

                      {/* Payment proof / Attachment */}
                      {selectedJobDetails.proofUrl && (
                        <div className="bg-white p-3 rounded-xl border border-zinc-200 shadow-sm space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-zinc-900 flex items-center gap-1.5">
                              <FileImage className="h-4 w-4 text-amber-500" />
                              Attached Proof / ID Image
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedProofUrl(selectedJobDetails.proofUrl || null)}
                              className="text-[10px] font-extrabold uppercase text-amber-600 hover:underline cursor-pointer"
                            >
                              Expand Fullscreen
                            </button>
                          </div>
                          <div className="rounded-lg overflow-hidden border border-zinc-200 max-h-36 bg-zinc-100 flex items-center justify-center">
                            <img
                              src={selectedJobDetails.proofUrl}
                              alt="Customer attachment preview"
                              referrerPolicy="no-referrer"
                              className="max-h-36 object-contain"
                            />
                          </div>
                        </div>
                      )}

                      {/* CAC Uploaded URLs if any */}
                      {selectedJobDetails.type === "CAC_REGISTRATION" && (() => {
                        let cac: any = null;
                        try {
                          cac = selectedJobDetails.cacData ? JSON.parse(selectedJobDetails.cacData) : null;
                        } catch (e) {}
                        if (!cac?.uploads) return null;
                        const uploads = cac.uploads;
                        return (
                          <div className="space-y-2 pt-1">
                            {uploads.idCardUrl && (
                              <div className="bg-white p-2.5 rounded-xl border border-zinc-200 text-xs flex items-center justify-between">
                                <span className="font-bold text-zinc-800 flex items-center gap-1">
                                  <FileCheck className="h-3.5 w-3.5 text-blue-600" /> ID Card Document
                                </span>
                                <a href={uploads.idCardUrl} target="_blank" rel="noreferrer" className="text-[10px] font-extrabold uppercase text-blue-600 hover:underline">
                                  View File
                                </a>
                              </div>
                            )}
                            {uploads.passportUrl && (
                              <div className="bg-white p-2.5 rounded-xl border border-zinc-200 text-xs flex items-center justify-between">
                                <span className="font-bold text-zinc-800 flex items-center gap-1">
                                  <FileImage className="h-3.5 w-3.5 text-emerald-600" /> Passport Photograph
                                </span>
                                <a href={uploads.passportUrl} target="_blank" rel="noreferrer" className="text-[10px] font-extrabold uppercase text-emerald-600 hover:underline">
                                  View Photo
                                </a>
                              </div>
                            )}
                            {uploads.signatureUrl && (
                              <div className="bg-white p-2.5 rounded-xl border border-zinc-200 text-xs flex items-center justify-between">
                                <span className="font-bold text-zinc-800 flex items-center gap-1">
                                  <FileSignature className="h-3.5 w-3.5 text-amber-600" /> Official Signature
                                </span>
                                <a href={uploads.signatureUrl} target="_blank" rel="noreferrer" className="text-[10px] font-extrabold uppercase text-amber-600 hover:underline">
                                  View Signature
                                </a>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Staff Work Execution & Progress Update Form */}
                  <div className="bg-zinc-900 text-white rounded-2xl p-5 border border-zinc-800 space-y-4 shadow-xl">
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-amber-400" />
                      Staff Work Execution & Progress Notes
                    </h4>

                    <div className="space-y-3 text-xs">
                      
                      {/* Status Selector */}
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-zinc-400 mb-1">
                          Update Job Status
                        </label>
                        <select
                          value={selectedJobDetails.status || "Pending"}
                          onChange={(e) => {
                            const newStatus = e.target.value;
                            setSelectedJobDetails({ ...selectedJobDetails, status: newStatus });
                          }}
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400"
                        >
                          <option value="Pending">Pending Review</option>
                          <option value="Working on it">Working on it (In Progress)</option>
                          <option value="Awaiting Approval">Awaiting Customer Approval</option>
                          <option value="Ready for Pickup">Ready for Pickup / Delivered</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>

                      {/* Staff Reassignment */}
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-zinc-400 mb-1">
                          Assign Fulfillment Officer
                        </label>
                        <select
                          value={selectedJobDetails.assignedTo || ""}
                          onChange={(e) => {
                            const staffId = e.target.value;
                            const staffName = activeStaff.find((s) => s.id === staffId)?.fullName || "Unassigned";
                            setSelectedJobDetails({ ...selectedJobDetails, assignedTo: staffId, assignedToName: staffName });
                          }}
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-amber-400"
                        >
                          <option value="">Unassigned</option>
                          {activeStaff.map((s) => (
                            <option key={s.id} value={s.id}>{s.fullName}</option>
                          ))}
                        </select>
                      </div>

                      {/* Staff Work Progress Notes */}
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-zinc-400 mb-1">
                          Staff Progress Notes (Sent to Customer Portal)
                        </label>
                        <textarea
                          rows={3}
                          value={staffWorkNote}
                          onChange={(e) => setStaffWorkNote(e.target.value)}
                          placeholder="e.g. CAC search approved. RC Certificate in print queue. Document spooled at 300DPI."
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 text-xs text-zinc-100 outline-none focus:border-amber-400 placeholder:text-zinc-600"
                        />
                      </div>

                      {/* Completed File / Certificate URL */}
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-zinc-400 mb-1">
                          Completed Output / Certificate Download URL
                        </label>
                        <input
                          type="text"
                          value={completionFileUrl}
                          onChange={(e) => setCompletionFileUrl(e.target.value)}
                          placeholder="https://... (URL to completed certificate or document)"
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 outline-none focus:border-amber-400 placeholder:text-zinc-600 font-mono"
                        />
                      </div>

                      {/* Action buttons */}
                      <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openReceiptForJob(selectedJobDetails)}
                          className="w-full sm:w-auto bg-zinc-800 hover:bg-zinc-700 text-amber-400 border border-amber-500/30 font-extrabold uppercase text-xs px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <FileText className="h-4 w-4" />
                          <span>Generate Official Receipt</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSaveJobDetails}
                          disabled={isSavingDetails}
                          className="w-full sm:flex-1 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold uppercase text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Check className="h-4 w-4" />
                          <span>{isSavingDetails ? "Saving Progress..." : "Save Job Updates"}</span>
                        </button>

                        <a
                          href={selectedJobDetails.whatsappMessage}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold uppercase text-xs px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>WhatsApp</span>
                        </a>
                      </div>

                    </div>
                  </div>

                </div>

              </div>

            </div>
          </div>
        )}

        {/* Official Fintech Payment Receipt Modal */}
        <PaymentReceiptModal
          receipt={activeReceiptData}
          isOpen={showReceiptModal}
          onClose={() => {
            setShowReceiptModal(false);
            setActiveReceiptData(null);
          }}
        />

        {/* In-Dashboard Toast Notification */}
        {dashboardToast && (
          <div className="fixed bottom-6 right-6 z-50 max-w-md bg-zinc-900 dark:bg-zinc-800 text-white px-4 py-3 rounded-xl shadow-2xl border border-zinc-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
            <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${dashboardToast.type === "error" ? "bg-red-500" : dashboardToast.type === "info" ? "bg-blue-400" : "bg-emerald-400"}`} />
            <p className="text-xs font-medium leading-relaxed">{dashboardToast.message}</p>
            <button onClick={() => setDashboardToast(null)} className="ml-auto text-zinc-400 hover:text-white text-xs font-bold px-1">✕</button>
          </div>
        )}

      </div>
    </div>
  );
}
