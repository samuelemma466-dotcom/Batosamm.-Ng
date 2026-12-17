import React, { useState, useEffect } from "react";
import { 
  Search, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  ArrowRight, 
  PhoneCall, 
  Calendar,
  FileText,
  Briefcase,
  GraduationCap,
  History,
  Sparkles
} from "lucide-react";
import { getStoredJobs, JobItem } from "../utils/localStorage";
import { fetchOrdersFromSupabase } from "../utils/supabase";
import OrderProgressTracker from "./OrderProgressTracker";
import { PaymentReceiptModal } from "./PaymentReceiptModal";

export default function TrackJob() {
  const [searchId, setSearchId] = useState("");
  const [trackedJob, setTrackedJob] = useState<JobItem | null>(null);
  const [searched, setSearched] = useState(false);
  const [recentJobs, setRecentJobs] = useState<JobItem[]>([]);
  const [error, setError] = useState("");
  const [selectedReceiptJob, setSelectedReceiptJob] = useState<JobItem | null>(null);

  // Load the canonical order list first; device storage is only a cache/fallback.
  useEffect(() => {
    let cancelled = false;
    const loadOrders = async () => {
      try {
        const jobs = await fetchOrdersFromSupabase();
        if (cancelled) return;
        const sorted = [...jobs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setRecentJobs(sorted.slice(0, 5));

        const params = new URLSearchParams(window.location.search);
        const queryId = params.get("trackId") || window.location.hash.split("?")[1]?.split("=")[1];
        if (queryId) {
          await handleTrackById(queryId, jobs);
        }
      } catch (loadError) {
        if (!cancelled) {
          setRecentJobs(getStoredJobs().slice(0, 5));
          setError("Live order records are temporarily unavailable. Please try again shortly.");
        }
      }
    };
    void loadOrders();
    return () => { cancelled = true; };
  }, []);

  const handleTrackById = async (id: string, jobsList?: JobItem[]) => {
    setError("");
    const list = jobsList || await fetchOrdersFromSupabase();
    const cleanId = id.trim().toUpperCase();
    const found = list.find(job => job.id.toUpperCase() === cleanId);

    if (found) {
      setTrackedJob(found);
      setSearchId(found.id);
    } else {
      setTrackedJob(null);
      setError(`No active job found with Reference ID "${cleanId}". Please check the spelling or create a new order.`);
    }
    setSearched(true);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) {
      setError("Please enter a valid Job ID.");
      return;
    }
    void handleTrackById(searchId);
  };

  return (
    <section id="track" className="bg-[#F5F5F7] dark:bg-zinc-950 text-[#1D1D1F] dark:text-zinc-100 py-16 sm:py-24 relative overflow-hidden font-sans min-h-[85vh] border-b border-zinc-200/50 dark:border-zinc-900 transition-colors duration-300">
      {/* Dynamic Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[350px] w-[350px] sm:w-[600px] rounded-full bg-blue-600/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 h-[250px] w-[250px] rounded-full bg-indigo-600/5 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-5xl px-6 relative z-10 space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-blue-500 dark:text-blue-400 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/15">
            Operational Verification & Milestones
          </span>
          <h2 className="mt-4 font-sans text-3xl font-black tracking-tight text-[#1D1D1F] dark:text-white sm:text-4xl uppercase">
            Live Order & Progress Tracker
          </h2>
          <p className="mt-3 font-sans text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-semibold">
            Track print orders, government corporate filings, and student admissions in real-time. Enter your Job ID to inspect live milestone steps and desk assignment.
          </p>
        </div>

        {/* Search Engine Container */}
        <div className="max-w-xl mx-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[24px] p-2 focus-within:border-black dark:focus-within:border-white transition-all shadow-md">
            <div className="pl-4 text-zinc-400">
              <Search className="h-5 w-5" />
            </div>
            <input
              type="text"
              placeholder="Enter Job ID (e.g., JOB-7701 or CAC-XXXXXX)..."
              value={searchId}
              onChange={(e) => {
                setSearchId(e.target.value);
                setError("");
              }}
              className="w-full bg-transparent border-0 px-3 py-3.5 text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 outline-none"
            />
            <button
              type="submit"
              className="rounded-[18px] bg-black dark:bg-white text-white dark:text-black hover:opacity-90 px-6 sm:px-8 py-3.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              Track
            </button>
          </form>

          {error && (
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-red-500/10 p-4 border border-red-500/20 animate-in fade-in">
              <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-red-500 leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Interactive Order Lifecycle Progress Tracker */}
        {searched && trackedJob && (
          <div className="animate-in fade-in zoom-in-98 duration-300">
            <OrderProgressTracker 
              job={trackedJob} 
              onOpenReceipt={(j) => setSelectedReceiptJob(j)} 
            />
          </div>
        )}

        {/* Recent Submissions lookup */}
        <div className="max-w-xl mx-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <History className="h-4 w-4 text-blue-500" />
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              Recent Orders
            </h4>
          </div>

          {recentJobs.length > 0 ? (
            <div className="space-y-2">
              {recentJobs.map((job) => (
                <button
                  key={job.id}
                  onClick={() => void handleTrackById(job.id)}
                  className="w-full flex items-center justify-between text-left rounded-2xl bg-zinc-50 dark:bg-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 p-3.5 border border-zinc-200/60 dark:border-zinc-800 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
                    <div>
                      <span className="font-mono text-[10px] font-bold text-zinc-400 block uppercase">
                        {job.id}
                      </span>
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1 group-hover:text-black dark:group-hover:text-white">
                        {job.type === "PRINT_ORDER" ? job.fileName : job.type === "CAC_REGISTRATION" ? job.businessName : job.fullName}
                      </span>
                    </div>
                  </div>

                  <span className="rounded-full bg-zinc-200/70 dark:bg-zinc-800 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    {job.status || "Received"}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-400 font-medium text-center py-4">
              No recent jobs found on this browser. Submit a print file or CAC request to see them here!
            </p>
          )}
        </div>

      </div>

      {/* Payment Receipt Modal */}
      {selectedReceiptJob && (
        <PaymentReceiptModal
          job={selectedReceiptJob}
          onClose={() => setSelectedReceiptJob(null)}
        />
      )}
    </section>
  );
}
