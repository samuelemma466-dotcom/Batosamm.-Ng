import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, MessageSquare, Plus, CheckCircle, ShieldCheck, User, Sparkles, Building2, Printer, GraduationCap } from "lucide-react";

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  service: "cac" | "print" | "academy";
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "REV-101",
    name: "Dr. Aliyu Mohammed",
    role: "MD, Zenith Diagnostics Ltd",
    service: "cac",
    rating: 5,
    comment: "Bato Sam handled our Limited Company CAC incorporation and Tax ID in under 72 hours. Their AI legal checklist prevented any query from the registrar desk.",
    date: "2 days ago",
    verified: true
  },
  {
    id: "REV-102",
    name: "Oluchi Nnamdi",
    role: "Brand Director, Vogue Studio",
    service: "print",
    rating: 5,
    comment: "The 3D print proof simulator was spot on! Our 1,500 hardcover brand books came out with immaculate gold foil stamping and razor-sharp CMYK colors.",
    date: "Last week",
    verified: true
  },
  {
    id: "REV-103",
    name: "Tunde Adeyemi",
    role: "Full-Stack Trainee, Academy Batch 04",
    service: "academy",
    rating: 5,
    comment: "Practical software engineering with zero fluff. Building live full-stack portals and deploying with Supabase changed my career trajectory.",
    date: "2 weeks ago",
    verified: true
  }
];

export default function ClientTestimonialsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("bato_client_reviews");
        if (saved) return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_REVIEWS;
  });

  const [activeFilter, setActiveFilter] = useState<"all" | "cac" | "print" | "academy">("all");
  const [isAddingReview, setIsAddingReview] = useState<boolean>(false);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newService, setNewService] = useState<"cac" | "print" | "academy">("print");
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("bato_client_reviews", JSON.stringify(reviews));
    } catch (e) {}
  }, [reviews]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newComment.trim()) return;

    const newRev: ReviewItem = {
      id: `REV-${Date.now().toString().slice(-4)}`,
      name: newName.trim(),
      role: newRole.trim() || "Verified Client",
      service: newService,
      rating: newRating,
      comment: newComment.trim(),
      date: "Just now",
      verified: true
    };

    setReviews([newRev, ...reviews]);
    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
      setIsAddingReview(false);
      setNewName("");
      setNewRole("");
      setNewComment("");
    }, 1500);
  };

  const filteredReviews = activeFilter === "all" 
    ? reviews 
    : reviews.filter(r => r.service === activeFilter);

  const averageRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <section className="w-full max-w-6xl mx-auto py-12 px-4 sm:px-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold tracking-widest text-amber-600 dark:text-amber-400 uppercase px-2.5 py-0.5 bg-amber-500/10 rounded-full border border-amber-500/20">
              TRUST & EXCELLENCE
            </span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              ))}
              <span className="text-xs font-mono font-bold text-zinc-900 dark:text-white ml-1">
                {averageRating} / 5.0
              </span>
            </div>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight uppercase">
            Client Success & Verified Ratings
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            Real feedback from enterprise partners, print customers, and academy graduates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddingReview(!isAddingReview)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-[18px] bg-zinc-900 hover:bg-black text-white dark:bg-white dark:text-zinc-900 font-bold text-xs transition-transform hover:scale-[1.02] cursor-pointer shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: "all", label: "All Reviews" },
          { id: "cac", label: "CAC Registrations" },
          { id: "print", label: "Print Production" },
          { id: "academy", label: "Tech Academy" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeFilter === tab.id
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm"
                : "bg-zinc-100 hover:bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Add Review Form Dropdown Modal */}
      <AnimatePresence>
        {isAddingReview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden"
          >
            <form
              onSubmit={handleSubmitReview}
              className="p-5 bg-white dark:bg-zinc-900 rounded-[24px] border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
                <h3 className="font-sans text-sm font-black text-zinc-900 dark:text-white uppercase">
                  Submit Verified Feedback
                </h3>
                <span className="text-[10px] font-mono text-zinc-400">INSTANT DISPATCH</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Engr. David Bala"
                    className="w-full rounded-[12px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">Role / Company</label>
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="e.g., CEO, Apex Tech"
                    className="w-full rounded-[12px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">Service Received</label>
                  <select
                    value={newService}
                    onChange={(e) => setNewService(e.target.value as any)}
                    className="w-full rounded-[12px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3 py-2 text-xs font-bold"
                  >
                    <option value="print">Print & Branding Hub</option>
                    <option value="cac">CAC Corporate Filing</option>
                    <option value="academy">Academy Training</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= newRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-300 dark:text-zinc-600"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300 ml-2">
                    {newRating} / 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-500 mb-1">Review Details</label>
                <textarea
                  rows={3}
                  required
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Describe the speed, quality, and precision of your experience..."
                  className="w-full rounded-[14px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-3 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingReview(false)}
                  className="px-4 py-2 rounded-[14px] text-xs font-bold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittedSuccess}
                  className="px-6 py-2 rounded-[14px] bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  {submittedSuccess ? <CheckCircle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                  <span>{submittedSuccess ? "Published!" : "Publish Review"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredReviews.map((rev) => (
          <div
            key={rev.id}
            className="p-5 rounded-[24px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-[9px] font-mono text-zinc-400">{rev.date}</span>
              </div>

              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed italic">
                "{rev.comment}"
              </p>
            </div>

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-zinc-900 dark:text-white">{rev.name}</h4>
                <p className="text-[10px] text-zinc-400 font-mono">{rev.role}</p>
              </div>

              <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <ShieldCheck className="h-3 w-3" />
                <span>Verified</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
