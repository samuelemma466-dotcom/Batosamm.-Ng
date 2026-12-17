import React, { useState, useEffect } from "react";
import { 
  FileText, Briefcase, GraduationCap, Download, Printer, 
  Search, ShieldCheck, CheckCircle2, QrCode, ExternalLink,
  Filter, Calendar, RefreshCw, Eye, ArrowUpRight, FolderOpen,
  Award, Sparkles, Receipt, Sliders, Share2, Wallet
} from "lucide-react";
import { JobItem } from "../utils/localStorage";
import { getCurrentUser } from "../utils/userSession";
import {
  getWalletBalance, fetchMyWalletTransactions, fetchMyDepositRequests,
  uploadProofToSupabase, createDepositRequest, fetchOrdersFromSupabase,
  WalletTransaction, DepositRequest
} from "../utils/supabase";
import { PaymentReceiptModal } from "./PaymentReceiptModal";
import DigitalVerificationModal from "./DigitalVerificationModal";
import InvoiceGeneratorModal from "./InvoiceGeneratorModal";
import InteractivePrintProofModal from "./InteractivePrintProofModal";

interface DocumentWalletProps {
  onNavigateToTab?: (tab: any) => void;
}

export default function DocumentWallet({ onNavigateToTab }: DocumentWalletProps) {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "receipts" | "cac" | "printing" | "academy">("all");
  const [activeReceiptJob, setActiveReceiptJob] = useState<JobItem | null>(null);
  const [selectedQrJob, setSelectedQrJob] = useState<JobItem | null>(null);
  
  // New Modal States
  const [verifyingJob, setVerifyingJob] = useState<JobItem | null>(null);
  const [invoiceJob, setInvoiceJob] = useState<JobItem | null>(null);
  const [proofJob, setProofJob] = useState<JobItem | null>(null);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>([]);
  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>([]);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositReference, setDepositReference] = useState("");
  const [depositProof, setDepositProof] = useState<File | null>(null);
  const [depositLoading, setDepositLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState("");
  const [walletSuccess, setWalletSuccess] = useState("");

  const currentUser = getCurrentUser();

  const loadDocuments = async () => {
    const all = await fetchOrdersFromSupabase();
    const sorted = [...all].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setJobs(sorted);
  };

  const loadWallet = async () => {
    setWalletLoading(true);
    const [balanceResult, transactions, requests] = await Promise.all([
      getWalletBalance(), fetchMyWalletTransactions(), fetchMyDepositRequests()
    ]);
    setWalletBalance(balanceResult.error ? null : balanceResult.balance);
    setWalletTransactions(transactions);
    setDepositRequests(requests);
    setWalletLoading(false);
  };

  useEffect(() => {
    void loadDocuments();
    void loadWallet();
    window.addEventListener("vanguard_jobs_updated", loadDocuments);
    window.addEventListener("bato_user_session_changed", loadWallet);
    return () => {
      window.removeEventListener("vanguard_jobs_updated", loadDocuments);
      window.removeEventListener("bato_user_session_changed", loadWallet);
    };
  }, []);

  const handleDepositSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setWalletError("");
    setWalletSuccess("");
    const amount = Number(depositAmount);
    if (!Number.isFinite(amount) || amount < 100) { setWalletError("Enter a deposit amount of at least ₦100."); return; }
    if (!depositReference.trim()) { setWalletError("Enter the bank transfer reference or narration."); return; }
    if (!depositProof) { setWalletError("Upload your transfer receipt so staff can verify the deposit."); return; }

    setDepositLoading(true);
    try {
      const upload = await uploadProofToSupabase(depositProof);
      if (upload.error || !upload.path) throw new Error(upload.error?.message || "The receipt could not be uploaded securely.");
      const result = await createDepositRequest({
        amount, paymentMethod: "Bank Transfer", paymentReference: depositReference.trim(), proofPath: upload.path
      });
      if (result.error) throw result.error;
      setDepositAmount(""); setDepositReference(""); setDepositProof(null);
      setWalletSuccess("Deposit request submitted. Funds become spendable only after staff verification.");
      await loadWallet();
    } catch (error: any) { setWalletError(error?.message || "Could not submit your deposit request."); }
    finally { setDepositLoading(false); }
  };

  const getJobTitle = (job: JobItem) => {
    if (job.type === "PRINT_ORDER") return job.fileName || "Print Docket";
    if (job.type === "CAC_REGISTRATION") return job.businessName || "CAC Registration Record";
    if (job.type === "ACADEMY_ENROLLMENT") return `${job.fullName || "Student"} - ${job.course}`;
    return `Order #${(job as any).id}`;
  };

  const getJobSubtitle = (job: JobItem) => {
    if (job.type === "PRINT_ORDER") return `${job.jobType || "Print"} • ${job.pages || 1} Pages • ${job.finishing || "Standard"}`;
    if (job.type === "CAC_REGISTRATION") return `${job.entityType || "Business"} • ${job.industry || "Commercial"}`;
    if (job.type === "ACADEMY_ENROLLMENT") return `Enrollment • ${job.preferredBatch || "Standard Batch"}`;
    return "Certified transaction record generated by BATO SAM platform.";
  };

  const filteredJobs = jobs.filter((job) => {
    if (!job) return false;
    
    // Category filtering
    if (selectedCategory === "cac" && job.type !== "CAC_REGISTRATION") return false;
    if (selectedCategory === "printing" && job.type !== "PRINT_ORDER") return false;
    if (selectedCategory === "academy" && job.type !== "ACADEMY_ENROLLMENT") return false;

    // Search query
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchId = (job.id || "").toLowerCase().includes(q);
    const matchName = getJobTitle(job).toLowerCase().includes(q);
    const matchSubtitle = getJobSubtitle(job).toLowerCase().includes(q);
    const matchType = (job.type || "").toLowerCase().includes(q);

    return matchId || matchName || matchSubtitle || matchType;
  });

  const getDocTypeBadge = (job: JobItem) => {
    switch (job.type) {
      case "CAC_REGISTRATION":
        return {
          label: "CAC Dossier",
          color: "bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800",
          icon: <Briefcase className="w-3.5 h-3.5" />
        };
      case "ACADEMY_ENROLLMENT":
        return {
          label: "Academy Certificate",
          color: "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800",
          icon: <GraduationCap className="w-3.5 h-3.5" />
        };
      case "PRINT_ORDER":
      default:
        return {
          label: "Print Receipt & Spec",
          color: "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800",
          icon: <FileText className="w-3.5 h-3.5" />
        };
    }
  };

  const handleDownloadJSON = (job: JobItem) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(job, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `BATOSAM_${job.id}_DOCUMENT.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[26px] bg-[#171717] p-6 text-white shadow-xl">
          <div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">Bato customer wallet</span><Wallet className="h-5 w-5 text-amber-300" /></div>
          <p className="mt-7 text-xs text-white/60">Available balance</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">{walletLoading ? "Loading…" : walletBalance === null ? "Unavailable" : `₦${walletBalance.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</p>
          <p className="mt-3 text-[11px] leading-5 text-white/55">Only approved deposits and confirmed credits count toward your spendable balance.</p>
          {walletBalance === null && !walletLoading && <p className="mt-3 text-xs text-amber-200">Sign in again or check the Supabase connection to load your wallet.</p>}
        </div>
        <form onSubmit={handleDepositSubmit} className="space-y-3 rounded-[26px] border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div><h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Add funds</h2><p className="mt-1 text-xs text-zinc-500">Use only bank details confirmed directly by Bato Sam staff. Submit your transfer receipt here for verification.</p></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">Amount (₦)<input type="number" min="100" step="0.01" value={depositAmount} onChange={e => setDepositAmount(e.target.value)} placeholder="e.g. 5000" className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white" /></label>
            <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">Transfer reference<input value={depositReference} onChange={e => setDepositReference(e.target.value)} placeholder="Bank narration / reference" className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white" /></label>
          </div>
          <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">Transfer receipt<input type="file" accept="image/png,image/jpeg,application/pdf" onChange={e => setDepositProof(e.target.files?.[0] || null)} className="mt-1.5 block w-full text-xs text-zinc-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#f4ead8] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#8b642e]" /></label>
          {walletError && <p role="alert" className="text-xs text-red-600">{walletError}</p>}
          {walletSuccess && <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400">{walletSuccess}</p>}
          <button type="submit" disabled={depositLoading || walletBalance === null} className="w-full rounded-xl bg-[#171717] px-4 py-3 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-900">{depositLoading ? "Submitting…" : "Submit deposit for verification"}</button>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Recent wallet activity</h3><div className="mt-3 space-y-3">
            {walletTransactions.length === 0 ? <p className="text-xs text-zinc-500">No verified wallet transactions yet.</p> : walletTransactions.slice(0,5).map(tx => <div key={tx.id} className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-2 last:border-0 dark:border-zinc-800"><div><p className="text-xs font-medium text-zinc-800 dark:text-zinc-100">{tx.description}</p><p className="mt-1 text-[10px] text-zinc-400">{new Date(tx.created_at).toLocaleString()} · {tx.reference}</p></div><span className={`text-xs font-semibold tabular-nums ${tx.direction === "credit" ? "text-emerald-600" : "text-zinc-800 dark:text-white"}`}>{tx.direction === "credit" ? "+" : "−"}₦{Number(tx.amount).toLocaleString("en-NG")}</span></div>)}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Deposit requests</h3><div className="mt-3 space-y-3">
            {depositRequests.length === 0 ? <p className="text-xs text-zinc-500">You have no deposit requests.</p> : depositRequests.slice(0,5).map(request => <div key={request.id} className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-2 last:border-0 dark:border-zinc-800"><div><p className="text-xs font-medium text-zinc-800 dark:text-zinc-100">₦{Number(request.amount).toLocaleString("en-NG")} · {request.payment_reference}</p><p className="mt-1 text-[10px] text-zinc-400">{new Date(request.created_at).toLocaleDateString()}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${request.status === "approved" ? "bg-emerald-50 text-emerald-700" : request.status === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{request.status}</span></div>)}
          </div>
        </div>
      </section>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-neutral-900 to-zinc-900 text-white rounded-3xl p-8 sm:p-10 border border-zinc-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Transaction & Document Vault
          </div>
          
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            Digital Document & Receipt Wallet
          </h1>
          
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            All your official invoices, digital payment receipts, CAC registration dockets, and student admission certifications stored securely in one centralized wallet.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-xs">
              <FolderOpen className="w-4 h-4 text-emerald-400" />
              <span className="font-bold">{jobs.length} Stored Documents</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-xs">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Instant QR Verification Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white dark:bg-zinc-900 p-4 sm:p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Search input */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by ID, File, or Entity..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 outline-none focus:border-black dark:focus:border-white transition-all"
            />
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: "all", label: "All Items" },
              { id: "receipts", label: "Receipts" },
              { id: "printing", label: "Print Jobs" },
              { id: "cac", label: "CAC Filings" },
              { id: "academy", label: "Academy" }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-black dark:bg-white text-white dark:text-black shadow-sm"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Document Grid */}
      {filteredJobs.length === 0 ? (
        <div className="w-full bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
            <FolderOpen className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-zinc-900 dark:text-zinc-100">
              No Documents in Wallet
            </h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Place a new printing order, CAC registration, or academy enrollment to have your official digital receipts stored here automatically.
            </p>
          </div>
          {onNavigateToTab && (
            <button
              onClick={() => onNavigateToTab("printing")}
              className="px-5 py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer"
            >
              Start New Order
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => {
            const badge = getDocTypeBadge(job);
            const title = getJobTitle(job);
            const subtitle = getJobSubtitle(job);

            return (
              <div 
                key={job.id} 
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6 group"
              >
                {/* Top card header */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wide border ${badge.color}`}>
                      {badge.icon}
                      <span>{badge.label}</span>
                    </span>

                    <span className="font-mono text-[10px] font-bold text-zinc-400">
                      {new Date(job.timestamp).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="font-mono text-[9px] font-bold text-zinc-400 tracking-wider">
                      REF: {job.id}
                    </span>
                    <h3 className="text-sm font-black text-zinc-900 dark:text-zinc-100 group-hover:text-black dark:group-hover:text-white transition-colors line-clamp-1">
                      {title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {subtitle}
                    </p>
                  </div>
                </div>

                {/* Pricing & Status info */}
                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <span className="block text-[9px] font-mono uppercase text-zinc-400">Amount Paid</span>
                    <span className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                      ₦{Number(job.totalCost || 0).toLocaleString()}
                    </span>
                  </div>

                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    {job.status || "Ready"}
                  </span>
                </div>

                {/* Bottom Action Triggers */}
                <div className="grid grid-cols-4 gap-1.5 pt-2">
                  <button
                    onClick={() => setActiveReceiptJob(job)}
                    className="p-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-black dark:hover:bg-white text-[10px] font-black tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                    title="View Official Receipt"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Receipt</span>
                  </button>

                  <button
                    onClick={() => setVerifyingJob(job)}
                    className="p-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                    title="View Authenticated Digital Certificate"
                  >
                    <ShieldCheck className="w-3 h-3 text-amber-500" />
                    <span>Verify</span>
                  </button>

                  <button
                    onClick={() => setInvoiceJob(job)}
                    className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                    title="Generate Pro-forma & Tax Invoice"
                  >
                    <Receipt className="w-3 h-3 text-blue-500" />
                    <span>Invoice</span>
                  </button>

                  {job.type === "PRINT_ORDER" ? (
                    <button
                      onClick={() => setProofJob(job)}
                      className="p-2 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                      title="Inspect 3D Print Proof"
                    >
                      <Sparkles className="w-3 h-3 text-blue-500" />
                      <span>3D Proof</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDownloadJSON(job)}
                      className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                      title="Download Metadata JSON"
                    >
                      <Download className="w-3 h-3" />
                      <span>JSON</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Payment Receipt Modal */}
      {activeReceiptJob && (
        <PaymentReceiptModal
          job={activeReceiptJob}
          onClose={() => setActiveReceiptJob(null)}
        />
      )}

      {/* Digital Certificate Verification Modal */}
      {verifyingJob && (
        <DigitalVerificationModal
          isOpen={true}
          job={verifyingJob}
          onClose={() => setVerifyingJob(null)}
        />
      )}

      {/* Official Tax Invoice Generator Modal */}
      {invoiceJob && (
        <InvoiceGeneratorModal
          isOpen={true}
          initialClientName={currentUser?.fullName || (invoiceJob.type === "CAC_REGISTRATION" ? invoiceJob.businessName : invoiceJob.type === "ACADEMY_ENROLLMENT" ? invoiceJob.fullName : "Client")}
          initialPhone={currentUser?.phone || ""}
          initialEmail={currentUser?.email || (invoiceJob.type === "ACADEMY_ENROLLMENT" ? invoiceJob.email : "")}
          onClose={() => setInvoiceJob(null)}
        />
      )}

      {/* 3D Print Proof Simulator Modal */}
      {proofJob && (
        <InteractivePrintProofModal
          isOpen={true}
          initialFileName={(proofJob as any).fileName || "Commercial_Document.pdf"}
          initialPages={(proofJob as any).pages || 24}
          initialColorMode={(proofJob as any).colorMode || "Color"}
          initialFinishing={(proofJob as any).finishing || "Spiral Binding"}
          onClose={() => setProofJob(null)}
        />
      )}

      {/* QR Popup modal */}
      {selectedQrJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedQrJob(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer text-sm font-bold"
            >
              ✕
            </button>

            <div className="space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-zinc-900 dark:text-zinc-100">
                Official Pickup Pass
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                Scan at BATO SAM customer desk to instantly retrieve your printed work or verified legal documents.
              </p>
            </div>

            {/* Simulated QR Code Canvas */}
            <div className="p-4 bg-white rounded-2xl border border-zinc-200 shadow-sm mx-auto w-48 h-48 flex items-center justify-center">
              <div className="w-full h-full bg-neutral-950 text-white rounded-xl p-3 flex flex-col justify-between">
                <div className="grid grid-cols-6 gap-1 w-full h-full">
                  <div className="bg-white rounded-xs col-span-2 row-span-2" />
                  <div className="bg-white/40 rounded-xs" />
                  <div className="bg-white/60 rounded-xs" />
                  <div className="bg-white rounded-xs col-span-2 row-span-2" />
                  <div className="bg-white/70 rounded-xs" />
                  <div className="bg-white/30 rounded-xs" />
                  <div className="bg-white/90 rounded-xs" />
                  <div className="bg-white/50 rounded-xs" />
                  <div className="bg-white rounded-xs col-span-2 row-span-2" />
                  <div className="bg-white/80 rounded-xs" />
                  <div className="bg-white/40 rounded-xs" />
                  <div className="bg-white/90 rounded-xs" />
                  <div className="bg-white rounded-xs col-span-2 row-span-2" />
                  <div className="bg-white/50 rounded-xs" />
                  <div className="bg-white/60 rounded-xs" />
                </div>
              </div>
            </div>

            <div className="font-mono text-[10px] text-zinc-400 font-bold">
              AUTH_TOKEN: {selectedQrJob.id}
            </div>

            <button
              onClick={() => setSelectedQrJob(null)}
              className="w-full py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              Close Pass
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
