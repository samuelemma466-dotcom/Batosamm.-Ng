// Local storage helper to manage sessions, admin visibility of jobs, and 48-hour auto-purge

export interface CACJob {
  id: string;
  type: "CAC_REGISTRATION";
  businessName: string;
  entityType: string;
  industry: string;
  status: string;
  timestamp: string;
  completedAt?: string;
  whatsappMessage: string;
  paymentRef?: string;
  totalCost?: number;
  cacData?: string;
  assignedTo?: string;
  assignedToName?: string;
  proofUrl?: string;
}

export interface PrintJob {
  id: string;
  type: "PRINT_ORDER";
  jobType: "Print" | "Scan" | "Graphic Design" | "Typing Job";
  fileName: string;
  pages: number;
  colorMode: string;
  finishing: string;
  instructions: string;
  totalCost: number;
  status: string;
  timestamp: string;
  completedAt?: string;
  whatsappMessage: string;
  paymentRef?: string;
  assignedTo?: string;
  assignedToName?: string;
  proofUrl?: string;
}

export interface EnrollmentJob {
  id: string;
  type: "ACADEMY_ENROLLMENT";
  fullName: string;
  email: string;
  phone: string;
  course: string;
  skillLevel?: string;
  preferredBatch?: string;
  status: string;
  timestamp: string;
  completedAt?: string;
  whatsappMessage: string;
  paymentRef?: string;
  totalCost?: number;
  assignedTo?: string;
  assignedToName?: string;
  proofUrl?: string;

  // Additional 5-step admissions wizard fields
  dob?: string;
  gender?: string;
  nationality?: string;
  address?: string;
  stateOfOrigin?: string;
  lga?: string;
  town?: string;
  religion?: string;
  skillsSelected?: string[];
  commitmentSigned?: boolean;
  paymentOption?: "full" | "installment_1";
}

export type JobItem = CACJob | PrintJob | EnrollmentJob;

export const AUTO_PURGE_WINDOW_HOURS = 48;
export const AUTO_PURGE_WINDOW_MS = AUTO_PURGE_WINDOW_HOURS * 60 * 60 * 1000; // 48 Hours = 172,800,000 ms

/**
 * Checks if a status string represents a completed/fulfilled job
 */
export function isJobDone(status?: string): boolean {
  if (!status) return false;
  const s = status.trim().toLowerCase();
  return (
    s === "completed" ||
    s === "fulfilled" ||
    s === "delivered" ||
    s === "done" ||
    s === "finished" ||
    s === "passed" ||
    s === "graduated" ||
    s === "approved & dispatched" ||
    s === "ready for pickup" ||
    s.includes("completed") ||
    s.includes("fulfilled") ||
    s.includes("delivered")
  );
}

/**
 * Updates job status and sets completedAt timestamp if transitioned to done
 */
export function updateJobStatus(id: string, status: string) {
  const current = getRawStoredJobs();
  const isDone = isJobDone(status);

  const updated = current.map((job) => {
    if (job.id === id) {
      const isCurrentlyDone = isJobDone(job.status);
      let completedAt = job.completedAt;

      if (isDone && (!completedAt || !isCurrentlyDone)) {
        completedAt = new Date().toISOString();
      } else if (!isDone) {
        completedAt = undefined;
      }

      return { ...job, status, completedAt };
    }
    return job;
  });

  localStorage.setItem("vanguard_pending_jobs", JSON.stringify(updated));
  
  // Trigger a custom event to notify components of the status change
  window.dispatchEvent(new Event("vanguard_jobs_updated"));
}

export function assignJobToStaff(jobId: string, staffId: string, staffName: string) {
  const current = getRawStoredJobs();
  const updated = current.map((job) => (job.id === jobId ? { ...job, assignedTo: staffId, assignedToName: staffName } : job));
  localStorage.setItem("vanguard_pending_jobs", JSON.stringify(updated));
  
  // Trigger a custom event to notify components of the status change
  window.dispatchEvent(new Event("vanguard_jobs_updated"));
}

/**
 * Internal raw reader without auto-pruning to avoid recursive loops
 */
function getRawStoredJobs(): JobItem[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem("vanguard_pending_jobs");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

/**
 * Automatically purges completed jobs older than 48 hours to save local storage
 */
export function cleanupCompletedJobsOlderThan48Hours(): {
  purgedCount: number;
  remainingCount: number;
  activeCount: number;
  completedCount: number;
} {
  if (typeof window === "undefined") {
    return { purgedCount: 0, remainingCount: 0, activeCount: 0, completedCount: 0 };
  }

  const rawJobs = getRawStoredJobs();
  if (rawJobs.length === 0) {
    return { purgedCount: 0, remainingCount: 0, activeCount: 0, completedCount: 0 };
  }

  const now = Date.now();
  let purgedCount = 0;
  let activeCount = 0;
  let completedCount = 0;

  const validJobs = rawJobs.filter((job) => {
    const done = isJobDone(job.status);
    if (done) {
      // Calculate completion age
      const completionDateStr = job.completedAt || job.timestamp;
      const completionTime = new Date(completionDateStr).getTime();
      const ageMs = now - completionTime;

      if (!isNaN(completionTime) && ageMs > AUTO_PURGE_WINDOW_MS) {
        purgedCount++;
        return false; // Purge expired completed job
      }
      completedCount++;
      return true; // Keep recent completed job within 48h window
    } else {
      activeCount++;
      return true; // Always retain active/pending jobs
    }
  });

  if (purgedCount > 0) {
    localStorage.setItem("vanguard_pending_jobs", JSON.stringify(validJobs));
    
    // Save purge stats for admin dashboard monitoring
    const purgeRecord = {
      lastPurgedAt: new Date().toISOString(),
      purgedCount,
      totalRemaining: validJobs.length,
      autoWindowHours: AUTO_PURGE_WINDOW_HOURS
    };
    try {
      localStorage.setItem("bato_sam_purge_stats", JSON.stringify(purgeRecord));
    } catch (e) {
      // ignore
    }

    window.dispatchEvent(new Event("vanguard_jobs_updated"));
  }

  return {
    purgedCount,
    remainingCount: validJobs.length,
    activeCount,
    completedCount
  };
}

/**
 * Gets auto-purge statistics
 */
export function getAutoPurgeStats() {
  if (typeof window === "undefined") {
    return {
      autoWindowHours: 48,
      lastPurgedAt: null,
      lastPurgedCount: 0,
      activeJobs: 0,
      recentDoneJobs: 0,
      totalJobs: 0
    };
  }

  const jobs = getRawStoredJobs();
  const activeJobs = jobs.filter(j => !isJobDone(j.status)).length;
  const recentDoneJobs = jobs.filter(j => isJobDone(j.status)).length;

  let lastPurgeInfo: any = null;
  try {
    const raw = localStorage.getItem("bato_sam_purge_stats");
    if (raw) lastPurgeInfo = JSON.parse(raw);
  } catch (e) {
    // ignore
  }

  return {
    autoWindowHours: AUTO_PURGE_WINDOW_HOURS,
    lastPurgedAt: lastPurgeInfo?.lastPurgedAt || null,
    lastPurgedCount: lastPurgeInfo?.purgedCount || 0,
    activeJobs,
    recentDoneJobs,
    totalJobs: jobs.length
  };
}

/**
 * Retrieves stored jobs with auto-purge executed
 */
export function getStoredJobs(): JobItem[] {
  if (typeof window === "undefined") return [];
  // Prune any completed jobs older than 48 hours before returning
  cleanupCompletedJobsOlderThan48Hours();
  return getRawStoredJobs();
}

export function saveJob(job: JobItem) {
  const current = getStoredJobs();
  // Ensure timestamp is set
  if (!job.timestamp) {
    job.timestamp = new Date().toISOString();
  }
  // If initialized in a completed state, set completedAt
  if (isJobDone(job.status) && !job.completedAt) {
    job.completedAt = new Date().toISOString();
  }

  const updated = [job, ...current];
  localStorage.setItem("vanguard_pending_jobs", JSON.stringify(updated));
  
  // Trigger a custom event to notify components of the update
  window.dispatchEvent(new Event("vanguard_jobs_updated"));
}

export function clearAllJobs() {
  localStorage.setItem("vanguard_pending_jobs", JSON.stringify([]));
  window.dispatchEvent(new Event("vanguard_jobs_updated"));
}

/**
 * Performs a complete system data wipe and purges all mock data & test state
 */
export function fullSystemDataWipe(preserveAdminUser: boolean = false): {
  success: boolean;
  clearedItems: string[];
  timestamp: string;
} {
  if (typeof window === "undefined") {
    return { success: false, clearedItems: [], timestamp: new Date().toISOString() };
  }

  const clearedItems: string[] = [];

  // 1. Wipe all pending and completed jobs
  localStorage.setItem("vanguard_pending_jobs", JSON.stringify([]));
  clearedItems.push("Orders, CAC Filings, Print Jobs & Academy Admissions");

  // 2. Wipe registered users and visitor statistics
  if (!preserveAdminUser) {
    localStorage.setItem("bato_sam_registered_users", JSON.stringify([]));
    localStorage.removeItem("bato_sam_current_user");
    localStorage.removeItem("bato_user_role");
    localStorage.removeItem("bato_user_session");
    clearedItems.push("Simulated & Registered User Accounts");
  } else {
    // Keep admin if requested
    try {
      const cur = localStorage.getItem("bato_sam_current_user");
      if (cur) {
        const u = JSON.parse(cur);
        if (u.role === "admin") {
          localStorage.setItem("bato_sam_registered_users", JSON.stringify([u]));
        } else {
          localStorage.setItem("bato_sam_registered_users", JSON.stringify([]));
          localStorage.removeItem("bato_sam_current_user");
        }
      }
    } catch (e) {
      localStorage.setItem("bato_sam_registered_users", JSON.stringify([]));
    }
  }

  // 3. Reset Analytics Counters
  localStorage.setItem("bato_sam_visitors", "0");
  localStorage.setItem("bato_sam_shares", "0");
  localStorage.removeItem("bato_sam_referred_by");
  clearedItems.push("Traffic & Referral Analytics Counters (Reset to 0)");

  // 4. Wipe Chat & Discussion Room Archives
  localStorage.removeItem("bato_chat_history");
  localStorage.removeItem("bato_discussion_rooms");
  localStorage.removeItem("bato_custom_order_draft");
  localStorage.removeItem("bato_sam_purge_stats");
  clearedItems.push("Discussion Room Logs & Drafts");

  // 5. Broadcast global state reset events
  window.dispatchEvent(new Event("vanguard_jobs_updated"));
  window.dispatchEvent(new Event("bato_user_session_changed"));
  window.dispatchEvent(new Event("bato_analytics_updated"));

  return {
    success: true,
    clearedItems,
    timestamp: new Date().toISOString()
  };
}
