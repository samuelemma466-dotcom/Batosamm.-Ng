import React, { useState, useEffect } from "react";
import { 
  Bell, Check, Trash2, X, CheckCircle2, Clock, 
  Sparkles, Award, FileText, Briefcase, ExternalLink,
  ShieldCheck, AlertCircle
} from "lucide-react";
import { getStoredJobs, JobItem } from "../utils/localStorage";
import { getCurrentUser } from "../utils/userSession";

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab: (tab: any) => void;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: "order" | "system" | "reward" | "security";
  targetTab?: string;
}

export default function NotificationCenter({
  isOpen,
  onClose,
  onNavigateToTab
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    // Generate real dynamic notification feed based on current stored jobs and user session
    const jobs = getStoredJobs();
    const user = getCurrentUser();

    const items: NotificationItem[] = [];

    // System welcome
    items.push({
      id: "sys-1",
      title: "Platform Core Connected",
      message: "BATO SAM High-Precision Engine is active with offline sync enabled.",
      timestamp: "Just now",
      read: false,
      type: "system",
      targetTab: "home"
    });

    if (user?.referralCount && user.referralCount > 0) {
      items.push({
        id: "ref-1",
        title: "Referral Rewards Earned",
        message: `You have ${user.referralCount * 10} reward points from ${user.referralCount} verified friend invite(s)!`,
        timestamp: "Active",
        read: false,
        type: "reward",
        targetTab: "profile"
      });
    }

    // Recent job status alerts
    jobs.slice(0, 4).forEach((job) => {
      let jobName = "Your submission";
      if (job.type === "PRINT_ORDER") jobName = job.fileName || "Print document";
      else if (job.type === "CAC_REGISTRATION") jobName = job.businessName || "CAC business filing";
      else if (job.type === "ACADEMY_ENROLLMENT") jobName = `${job.fullName || "Student"} (${job.course})`;

      items.push({
        id: `job-${job.id}`,
        title: `Order #${job.id} Status: ${job.status || "In Queue"}`,
        message: `${jobName} has been verified and registered in the system pipeline.`,
        timestamp: new Date(job.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false,
        type: "order",
        targetTab: "track"
      });
    });

    setNotifications(items);
  }, [isOpen]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const handleClickItem = (item: NotificationItem) => {
    setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, read: true } : n));
    if (item.targetTab) {
      onNavigateToTab(item.targetTab);
    }
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-[998] flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md bg-white dark:bg-zinc-900 h-full border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tray Header */}
        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-900 dark:text-zinc-100">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-zinc-900 dark:text-zinc-100">
                Activity Center
              </h3>
              <p className="text-xs text-zinc-500 font-medium">
                {unreadCount} unread update{unreadCount !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={markAllRead}
                className="text-[11px] font-bold text-zinc-500 hover:text-black dark:hover:text-white transition-colors cursor-pointer px-2 py-1 rounded-lg"
              >
                Mark Read
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-black dark:hover:text-white rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
                <Check className="w-6 h-6" />
              </div>
              <p className="text-xs text-zinc-500 font-bold">
                You're all caught up! No active alerts.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => handleClickItem(item)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                  !item.read 
                    ? "bg-zinc-50 dark:bg-zinc-850/70 border-zinc-200 dark:border-zinc-700/80 shadow-xs" 
                    : "bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800/60 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    )}
                    <h4 className="text-xs font-black text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </h4>
                  </div>
                  <span className="font-mono text-[9px] text-zinc-400">
                    {item.timestamp}
                  </span>
                </div>

                <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
                  {item.message}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Tray Footer */}
        {notifications.length > 0 && (
          <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
            <button
              onClick={clearAll}
              className="text-red-500 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1.5 font-bold cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Notifications</span>
            </button>

            <span className="text-[10px] font-mono text-zinc-400">
              Live Real-Time Stream
            </span>
          </div>
        )}

      </div>
    </div>
  );
}
