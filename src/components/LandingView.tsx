import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowRight, Printer, Briefcase, GraduationCap, MapPin, 
  Phone, MessageSquare, Clock, ShieldCheck, CheckCircle2, 
  ChevronDown, ChevronUp, FileText, ExternalLink, Sparkles, 
  HelpCircle, Compass, Zap
} from "lucide-react";
import BatoLogo from "./BatoLogo";
import ClientTestimonialsSection from "./ClientTestimonialsSection";

interface LandingViewProps {
  onGetStarted: () => void;
  onNavigateTab?: (tab: "home" | "printing" | "cac" | "academy" | "wallet" | "dashboard" | "track" | "profile") => void;
  onOpenLegal?: (tab: "terms" | "privacy") => void;
}

export default function LandingView({ 
  onGetStarted, 
  onNavigateTab,
  onOpenLegal 
}: LandingViewProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const navigate = (tab: "home" | "printing" | "cac" | "academy" | "wallet" | "dashboard" | "track" | "profile") => {
    if (onNavigateTab) {
      onNavigateTab(tab);
    } else {
      onGetStarted();
    }
  };

  const faqs = [
    {
      question: "How fast can my documents, thesis, or commercial print job be produced?",
      answer: "Standard document printing, flyer batches, and spiral-bound projects are typically completed within 2 to 4 hours or same-day. Hardcover thesis binding with custom metallic gold-foil lettering takes 24 to 48 hours to ensure proper drying and archival casing. You can track your order status in real time using your Order ID."
    },
    {
      question: "What is required to register a Business Name with the CAC, and how much does it cost?",
      answer: "A Business Name registration with the Corporate Affairs Commission costs ₦25,000 all-inclusive on our platform. You will need: (1) Two proposed business names, (2) Nature of business, (3) Valid National Identification Number (NIN) for proprietor(s), (4) Passport photograph, and (5) Business address. Average turnaround is 2 to 3 working days."
    },
    {
      question: "Is tuition at Jovibe Code Tech Academy genuinely 100% free?",
      answer: "Yes. Tuition and curriculum instruction are 100% sponsored by Bato Sam Digital Hub with zero lecture fees. For students who attend in-person practical lab sessions at our Badagry center, a nominal ₦200 per session is contributed toward generator power and dedicated fiber internet. Graduation diploma assessment and tamper-evident credential verification carries a ₦5,500 fee upon course completion."
    },
    {
      question: "Can I submit files online and have my print order delivered, or must I visit the physical shop?",
      answer: "Both options are supported. You can configure your print order, upload PDF/Word files, and approve digital proofs online. Finished jobs can be picked up directly at Shop 20, Pabe Plaza, Badagry Expressway, or dispatched via registered courier straight to your home or office anywhere in Lagos and nationwide."
    },
    {
      question: "How do I verify the authenticity of an invoice, receipt, or CAC document from Bato Sam?",
      answer: "Every official document, invoice, and graduation certificate generated through our platform includes an embedded cryptographic QR code and unique reference ID. Anyone can scan the QR code or use our online Digital Authenticator tool to instantly verify issuance date, seal validity, and payment confirmation."
    },
    {
      question: "What payment methods do you accept, and are transactions secure?",
      answer: "We accept direct bank transfers, online card payments, and POS/cash payments at our physical front desk. All transactions receive an official Tax Invoice and Payment Receipt with verifiable serial numbers. Statutory government registry fees are remitted directly to the designated government accounts."
    }
  ];

  return (
    <div className="relative min-h-screen bg-[#FAF9FB] dark:bg-zinc-950 text-[#1A1A1A] dark:text-zinc-100 font-sans transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-16">

        {/* Hero Section */}
        <section className="pt-4 pb-8 sm:py-12 border-b border-zinc-200 dark:border-zinc-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Clear Value Proposition */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Commercial Printing • CAC Registrations • Tech Academy</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-white uppercase leading-[1.1]">
                High-Speed Printing, <br />
                CAC Company Filing &amp; <br />
                <span className="text-zinc-500 dark:text-zinc-400">Tuition-Free Tech Training.</span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                Serving businesses, scholars, and aspiring developers across Lagos State and nationwide. Visit our physical center at Pabe Plaza, Badagry Expressway, or submit and track your orders online with real-time proofs.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => navigate("printing")}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md hover:shadow-lg active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>Configure Print Order</span>
                </button>

                <button
                  onClick={() => navigate("cac")}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-850 text-zinc-900 dark:text-white border border-zinc-300 dark:border-zinc-700 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm hover:shadow"
                >
                  <Briefcase className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Register a Business (CAC)</span>
                </button>

                <button
                  onClick={() => navigate("academy")}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>Explore Free Academy</span>
                </button>
              </div>
            </div>

            {/* Right Column: Interactive Quick Card / Overview */}
            <div className="lg:col-span-5">
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-6">
                
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
                  <div className="flex items-center gap-3">
                    <BatoLogo size={38} animate={false} monochrome={false} />
                    <div>
                      <h2 className="text-sm font-black uppercase text-zinc-900 dark:text-white">
                        BATO SAM DIGITAL HUB
                      </h2>
                      <p className="text-[10px] font-mono text-zinc-400">
                        RC REGISTERED // LAGOS STATE, NIGERIA
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    Active Desk
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-850/60 border border-zinc-200/60 dark:border-zinc-800">
                    <MapPin className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-white block">Physical Location</span>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                        Shop 20, Pabe Plaza, Pure Water Bus-Stop, Badagry Expressway, Lagos State.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-850/60 border border-zinc-200/60 dark:border-zinc-800">
                    <Clock className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-white block">Operating Schedule</span>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                        Monday – Saturday: 8:00 AM – 6:00 PM (Sunday Closed)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-850/60 border border-zinc-200/60 dark:border-zinc-800">
                    <Phone className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-white block">Direct Telephone &amp; WhatsApp</span>
                      <a href="tel:+2349043017213" className="text-zinc-700 dark:text-zinc-300 hover:underline text-[11px] font-mono font-semibold">
                        +234 904 301 7213
                      </a>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={() => navigate("track")}
                    className="w-full py-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-900 dark:text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <span>Track Active Order Status</span>
                  </button>

                  <button
                    onClick={onGetStarted}
                    className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Sign In to Client Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* The Three Pillars: Transparent Services & Capabilities */}
        <section className="space-y-6 text-left">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 block mb-1">
              Core Enterprise Pillars // Transparent Scope
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">
              Primary Business Services
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
              Clear specifications, transparent pricing, and predictable timelines for individuals, corporate bodies, and students.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Pillar 1: Digital Printing */}
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Printer className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                    Commercial Print &amp; Bindery
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                    Laser monochrome from ₦80/page, vibrant high-volume color, hardcover gold-foil thesis production, and spiral binding.
                  </p>
                </div>

                <ul className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    <span>80gsm Bond to 350gsm Matte Card</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    <span>Interactive 3D Spot UV &amp; Foil Proofing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    <span>Prepress Caliper &amp; Spine Yield Studio</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    <span>Digital E-Signature Proof Sign-Off</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => navigate("printing")}
                className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <span>Launch Print Estimator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Pillar 2: CAC Registrations */}
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                    CAC Corporate Registrations
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                    Fast-track legal filing for Business Names (₦25,000), Limited Liability Companies (LTD), and Incorporated Trustees/NGOs.
                  </p>
                </div>

                <ul className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />
                    <span>2 to 3 Working Days Name &amp; Entity Turnaround</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />
                    <span>AI Conflict Pre-Check to Eliminate Queries</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />
                    <span>Automatic Tax Identification Number (TIN)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />
                    <span>Corporate Bank Account Opening Dossier</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => navigate("cac")}
                className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <span>Start CAC Filing</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Pillar 3: Jovibe Tech Academy */}
            <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                    Jovibe Code Tech Academy
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                    100% Tuition-Free vocational software engineering, web development, UI/UX design, and AI tooling with verified diplomas.
                  </p>
                </div>

                <ul className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400" />
                    <span>Zero Tuition Fee (100% Sponsored Curriculum)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400" />
                    <span>₦200/session In-Person Practical Power Lab</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400" />
                    <span>Production Project Portfolio Reviews</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400" />
                    <span>₦5,500 Tamper-Evident Graduation Credential</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => navigate("academy")}
                className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-black dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <span>View Course Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </section>

        {/* Transparent Workflow: How It Works */}
        <section className="p-8 sm:p-10 rounded-3xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-left space-y-8">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 block mb-1">
              Fulfillment Blueprint // Clear Timeline
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">
              How We Fulfill Your Orders
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <span className="text-2xl font-black font-mono text-zinc-300 dark:text-zinc-700 block">01</span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Submit Specs or Walk In
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Enter your print parameters or business name preferences online, or consult directly with our front desk staff at Pabe Plaza.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-2xl font-black font-mono text-zinc-300 dark:text-zinc-700 block">02</span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Instant Quote &amp; Digital Proof
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Review your exact cost breakdown and inspect high-resolution 3D textures, spine thickness, and bleed margins before authorizing.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-2xl font-black font-mono text-zinc-300 dark:text-zinc-700 block">03</span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Precision Execution
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Print jobs are processed on high-speed commercial laser presses; CAC dossiers are submitted to the registrar under legal supervision.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-2xl font-black font-mono text-zinc-300 dark:text-zinc-700 block">04</span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Pickup or Doorstep Courier
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Collect your completed work at our Badagry center or receive prompt dispatch to your address with tamper-evident digital verification.
              </p>
            </div>
          </div>
        </section>

        {/* Physical Center & Contact Desk */}
        <section className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-left shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-6 space-y-4">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 block mb-1">
                Walk-In Front Desk // Lagos Center
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                Visit Our Physical Center
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Our walk-in facility is fully equipped with commercial laser production engines, binding equipment, a corporate consultation room, and a dedicated student coding lab.
              </p>

              <div className="space-y-2.5 pt-2 text-xs">
                <div className="flex items-start gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <MapPin className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                  <span>Shop 20, Pabe Plaza, Pure Water Bus-Stop, Badagry Expressway, Lagos State, Nigeria.</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <Clock className="w-4 h-4 text-zinc-500 shrink-0" />
                  <span>Monday – Saturday: 8:00 AM – 6:00 PM WAT</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <Phone className="w-4 h-4 text-zinc-500 shrink-0" />
                  <a href="tel:+2349043017213" className="hover:underline font-mono font-bold">
                    +234 904 301 7213
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col sm:flex-row gap-3">
              <a
                href="https://wa.me/2349043017213"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors text-left flex flex-col justify-between space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <MessageSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <ExternalLink className="w-4 h-4 text-emerald-500" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase text-emerald-900 dark:text-emerald-300 block">
                    Chat with Desk on WhatsApp
                  </span>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block mt-0.5">
                    Instant quotes, file transfers, and consultation.
                  </span>
                </div>
              </a>

              <a
                href="tel:+2349043017213"
                className="flex-1 p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-850/60 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-left flex flex-col justify-between space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <Phone className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
                  <ExternalLink className="w-4 h-4 text-zinc-400" />
                </div>
                <div>
                  <span className="text-xs font-black uppercase text-zinc-900 dark:text-white block">
                    Call Operational Office
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block mt-0.5">
                    Speak directly with a production officer.
                  </span>
                </div>
              </a>
            </div>

          </div>
        </section>

        {/* Real Customer FAQs */}
        <section className="text-left space-y-6">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 block mb-1">
              Customer Guidance // Clear Answers
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
              Concrete answers addressing production timelines, legal compliance, training conditions, and payment security.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-xs transition-colors"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-850/50 transition-colors"
                  >
                    <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                      {faq.question}
                    </span>
                    <div className="p-1 rounded-lg text-zinc-400 shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed border-t border-zinc-100 dark:border-zinc-800/80">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Client Reviews Section (Refactored for genuine transparency) */}
        <ClientTestimonialsSection />

      </div>

      {/* Sticky Mobile Contact & Quick Estimate Bar (Unobtrusive) */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 p-3 sm:hidden shadow-lg flex items-center justify-between gap-2">
        <a
          href="https://wa.me/2349043017213"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>WhatsApp Desk</span>
        </a>

        <button
          onClick={() => navigate("printing")}
          className="flex-1 py-2.5 px-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Quick Estimate</span>
        </button>
      </div>

    </div>
  );
}
