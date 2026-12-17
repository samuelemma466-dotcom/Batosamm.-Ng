import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, MessageSquare, Plus, CheckCircle, ShieldCheck, User, Building2, Printer, GraduationCap, X } from "lucide-react";

export interface ReviewItem {
  id: string;
  name: string;
  organization?: string;
  service: "cac" | "print" | "academy";
  rating: number;
  comment: string;
  date: string;
  orderReference?: string;
  verified: boolean;
}

export default function ClientTestimonialsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("bato_verified_reviews");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            // Legacy browser-stored flags are user-editable and cannot prove verification.
            return parsed.map((review) => ({ ...review, verified: false }));
          }
        }
      } catch (e) {}
    }
    return [];
  });

  const [activeFilter, setActiveFilter] = useState<"all" | "cac" | "print" | "academy">("all");
  const [isAddingReview, setIsAddingReview] = useState<boolean>(false);
  const [newName, setNewName] = useState("");
  const [newOrg, setNewOrg] = useState("");
  const [newService, setNewService] = useState<"cac" | "print" | "academy">("print");
  const [newOrderRef, setNewOrderRef] = useState("");
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("bato_verified_reviews", JSON.stringify(reviews));
    } catch (e) {}
  }, [reviews]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newComment.trim()) return;

    const newRev: ReviewItem = {
      id: `REV-${Date.now().toString().slice(-5)}`,
      name: newName.trim(),
      organization: newOrg.trim() || undefined,
      service: newService,
      rating: newRating,
      comment: newComment.trim(),
      orderReference: newOrderRef.trim() || undefined,
      date: "Just now",
      verified: false
    };

    setReviews([newRev, ...reviews]);
    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
      setIsAddingReview(false);
      setNewName("");
      setNewOrg("");
      setNewOrderRef("");
      setNewComment("");
    }, 1200);
  };

  const filteredReviews = reviews.filter(r => {
    if (activeFilter === "all") return true;
    return r.service === activeFilter;
  });

  const serviceLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    cac: { label: "CAC Registration", icon: <Building2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> },
    print: { label: "Print Production", icon: <Printer className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> },
    academy: { label: "Tech Academy", icon: <GraduationCap className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> },
  };

  return (
    <section className="w-full text-left font-sans">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 block mb-1">
            Client Experiences // Transparent Feedback
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">
            Client Reviews
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-xl">
            Real feedback from commercial print clients, corporate founders, and Tech Academy graduates who work with our Badagry center.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddingReview(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Write a Review</span>
          </button>
        </div>
      </div>

      {/* Filter Chips */}
      {reviews.length > 0 && (
        <div className="flex items-center gap-2 pt-4 pb-2 overflow-x-auto">
          {(["all", "print", "cac", "academy"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === filter
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {filter === "all" ? "All Reviews" : filter === "print" ? "Print & Binding" : filter === "cac" ? "CAC Filings" : "Tech Academy"}
              <span className="ml-1.5 text-[10px] opacity-70">
                ({filter === "all" ? reviews.length : reviews.filter(r => r.service === filter).length})
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Reviews Grid or Authentic Placeholder */}
      <div className="pt-6">
        {reviews.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 text-center max-w-2xl mx-auto shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-2">
              No Client Reviews Submitted Yet
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed mb-6">
              Reviews submitted here are unverified until our team checks the related order, filing, or student record. We do not generate synthetic testimonials. Have you used our services? We invite you to share your authentic experience.
            </p>
            <button
              onClick={() => setIsAddingReview(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Submit First Review</span>
            </button>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-zinc-50 dark:bg-zinc-850/40 border border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
            No reviews yet under this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {serviceLabels[rev.service]?.icon}
                      <span>{serviceLabels[rev.service]?.label}</span>
                    </span>
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-zinc-300 dark:text-zinc-700"}`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed mb-4">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px]">
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-white block">
                      {rev.name}
                    </span>
                    {rev.organization && (
                      <span className="text-[10px] text-zinc-400 block truncate max-w-[160px]">
                        {rev.organization}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono text-right">
                    {rev.verified ? "Verified" : "Pending verification"}
                    <span className="block">{rev.date}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      <AnimatePresence>
        {isAddingReview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl my-8 text-zinc-900 dark:text-white"
            >
              <button
                onClick={() => setIsAddingReview(false)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-6">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                  Customer Experience Desk
                </span>
                <h3 className="text-lg font-black uppercase tracking-tight">
                  Submit Your Client Review
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Help prospective clients understand what it's like to print, file corporate registries, or study with Bato Sam.
                </p>
              </div>

              {submittedSuccess ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Review Submitted Successfully!
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Thank you for supporting transparency at Bato Sam Digital Hub.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samuel Emma"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-850 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                        Organization / Business (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Apex Logistics Ltd"
                        value={newOrg}
                        onChange={(e) => setNewOrg(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-850 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                        Service Category *
                      </label>
                      <select
                        value={newService}
                        onChange={(e) => setNewService(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-850 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white cursor-pointer"
                      >
                        <option value="print">Commercial Print & Binding</option>
                        <option value="cac">CAC Corporate Registration</option>
                        <option value="academy">Jovibe Tech Academy</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                        Order Ref or Student ID (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. PRNT-4821 or JVB-04"
                        value={newOrderRef}
                        onChange={(e) => setNewOrderRef(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-850 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                        Rating (1 to 5 Stars) *
                      </label>
                      <div className="flex items-center gap-2 pt-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewRating(star)}
                            className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 ${star <= newRating ? "fill-amber-400 text-amber-400" : "text-zinc-300 dark:text-zinc-600"}`}
                            />
                          </button>
                        ))}
                        <span className="text-xs font-mono font-bold text-zinc-500 ml-1">
                          {newRating}.0 / 5
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Your Feedback / Review *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Describe the print quality, turnaround speed, filing process, or learning experience..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-850 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingReview(false)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                    >
                      Submit Review
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
