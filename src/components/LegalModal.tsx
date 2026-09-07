import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, FileText, X, CheckCircle, Lock, Scale, Printer, Briefcase, GraduationCap, ExternalLink } from "lucide-react";
import BatoLogo from "./BatoLogo";

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "terms" | "privacy";
}

export default function LegalModal({ isOpen, onClose, initialTab = "terms" }: LegalModalProps) {
  const [activeTab, setActiveTab] = useState<"terms" | "privacy">(initialTab);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col text-[#1D1D1F] dark:text-zinc-100"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-850/50 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black tracking-tight uppercase">
                  Bato Sam Legal & Compliance Desk
                </h2>
                <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  RC Corporate & Data Governance Policies // Updated 2026
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="px-6 pt-3 border-b border-zinc-200 dark:border-zinc-800 flex gap-2 bg-white dark:bg-zinc-900 shrink-0">
            <button
              onClick={() => setActiveTab("terms")}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "terms"
                  ? "border-zinc-900 dark:border-white text-zinc-900 dark:text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Terms of Service</span>
            </button>
            <button
              onClick={() => setActiveTab("privacy")}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "privacy"
                  ? "border-zinc-900 dark:border-white text-zinc-900 dark:text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Privacy Policy & NDPR</span>
            </button>
          </div>

          {/* Body Content (Scrollable) */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {activeTab === "terms" ? (
              <div className="space-y-6">
                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                    1. Scope of Digital & Physical Services
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    Bato Sam Digital Hub operates a physical business and engineering center located at Shop 20, Pabe Plaza, Pure Water Bus-Stop, Badagry Expressway, Lagos State, Nigeria. Our platform provides digital document printing and bindery, Corporate Affairs Commission (CAC) filing facilitation, and technical education via Jovibe Code Tech Academy. By using our walk-in or online portals, you accept these operational terms in full.
                  </p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    2. Print Production, Proof Approvals & Tolerances
                  </h3>
                  <ul className="text-xs sm:text-sm list-disc pl-5 space-y-1.5 text-zinc-600 dark:text-zinc-400">
                    <li>
                      <strong>Proof Responsibility:</strong> Clients are provided digital 2D/3D proofing previews and an E-Signature Sign-Off mechanism. Once an order is approved and sent to press, typographical, layout, or color inaccuracies present in the supplied artwork are the sole responsibility of the client.
                    </li>
                    <li>
                      <strong>Standard Trimming Tolerances:</strong> Commercial rotary trimming operates with a ±1.5mm mechanical cutting tolerance. Artwork must include minimum 3mm bleed margins for borderless finishing.
                    </li>
                    <li>
                      <strong>48-Hour File Storage Hygiene:</strong> To protect client privacy and server efficiency, customer-submitted print documents and high-resolution artwork are automatically purged from active staging storage 48 hours after order fulfillment.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    3. Corporate Affairs Commission (CAC) Registration Terms
                  </h3>
                  <ul className="text-xs sm:text-sm list-disc pl-5 space-y-1.5 text-zinc-600 dark:text-zinc-400">
                    <li>
                      <strong>Official Facilitation:</strong> Bato Sam Digital Hub acts as an accredited corporate facilitation desk executing electronic filings directly with the Corporate Affairs Commission of the Federal Republic of Nigeria under CAMA 2020.
                    </li>
                    <li>
                      <strong>Name Availability & Registrar Authority:</strong> Name availability approvals are subject to statutory registrar determination. If a proposed name is queried or rejected by the CAC due to pre-existing registration or trademark conflict, our desk provides up to two free alternative name resubmissions.
                    </li>
                    <li>
                      <strong>Identity Accuracy:</strong> The applicant certifies that all submitted National Identification Numbers (NIN), voter cards, passports, and director declarations are authentic, valid, and legally owned by the respective parties.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    4. Jovibe Code Tech Academy Guidelines
                  </h3>
                  <ul className="text-xs sm:text-sm list-disc pl-5 space-y-1.5 text-zinc-600 dark:text-zinc-400">
                    <li>
                      <strong>100% Tuition-Free Sponsorship:</strong> All course lecture materials, curriculum outlines, and instructor guidance are sponsored with zero tuition fees.
                    </li>
                    <li>
                      <strong>Physical Lab Facility Contribution:</strong> For students attending in-person practical lab sessions at our Badagry center, a nominal operational contribution of ₦200 per session applies to cover facility power generation and dedicated high-speed internet.
                    </li>
                    <li>
                      <strong>Graduation & Certificate Verification:</strong> Issuance of the tamper-evident digital diploma and verifiable physical credential entails a ₦5,500 graduation assessment and certification fee.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                    5. Payments, Official Receipts & Refunds
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    All financial transactions are issued an official Bato Sam Digital Hub receipt with a cryptographic QR verification seal. Statutory fees remitted to government registries (e.g. CAC statutory filing fees and Stamp Duties) are non-refundable once the government electronic transaction has been processed. Commercial print orders may be refunded or reprinted free of charge if manufacturing defects or machine printing errors occur prior to handover.
                  </p>
                </section>
              </div>
            ) : (
              <div className="space-y-6">
                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    1. Data Governance & NDPR Compliance
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    Bato Sam Digital Hub strictly adheres to the Nigeria Data Protection Regulation (NDPR) and international privacy frameworks. We treat all customer identity records, business filings, student profiles, and personal print manuscripts as confidential property.
                  </p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                    2. What Information We Collect
                  </h3>
                  <ul className="text-xs sm:text-sm list-disc pl-5 space-y-1.5 text-zinc-600 dark:text-zinc-400">
                    <li><strong>Contact & Order Information:</strong> Full name, telephone number, WhatsApp contact, delivery address, and email address for order notifications.</li>
                    <li><strong>Statutory Registration Information:</strong> For CAC filings, government-mandated documents including valid National Identification Numbers (NIN), passport photographs, and business addresses as required by CAMA 2020.</li>
                    <li><strong>Print Artwork & Manuscripts:</strong> Digital files uploaded for commercial printing, typesetting, and bookbinding.</li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                    3. Strict Non-Disclosure & Security
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    We do not sell, rent, or lease customer data to third-party advertisers or marketing aggregators. Information is shared strictly with regulatory institutions (such as the CAC for corporate registration) when explicitly authorized by you to fulfill the requested legal service.
                  </p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                    4. Data Retention & Automated Purge Policy
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    Uploaded document manuscripts, high-res graphic artwork, and temporary proof files are systematically queued for automated permanent deletion 48 hours post-fulfillment. Official tax invoices, registration certificates, and academic graduation transcripts remain preserved in our digital document wallet for user verification and client download.
                  </p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-white" />
                    5. Your Data Rights & Contact Information
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                    You have the right to inspect, update, or request the complete deletion of your profile data at any time. For compliance inquiries, reach our Data Governance Officer at <span className="font-mono text-zinc-900 dark:text-white font-semibold">compliance@batosam.ng</span> or visit our physical desk at Shop 20, Pabe Plaza, Pure Water Bus-Stop, Badagry Expressway, Lagos.
                  </p>
                </section>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850/50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <span className="text-[11px] text-zinc-500 font-mono">
              Bato Sam Digital Hub Ltd. // Regulated under CAMA 2020
            </span>
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              I Understand & Agree
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
