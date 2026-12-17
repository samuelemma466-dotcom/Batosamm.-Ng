import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Briefcase, Printer, GraduationCap, ArrowUpRight, Wallet, FolderOpen,
  Settings2, Receipt, ShieldCheck, ChevronRight, Sparkles, Clock3, UserRound,
  FileText, Eye
} from "lucide-react";
import { UserAccount } from "../utils/userSession";
import InvoiceGeneratorModal from "./InvoiceGeneratorModal";
import DigitalVerificationModal from "./DigitalVerificationModal";
import InteractivePrintProofModal from "./InteractivePrintProofModal";

interface UserDashboardProps {
  currentUser: UserAccount | null;
  onSelectService: (service: "cac" | "printing" | "academy") => void;
  onNavigateToTab?: (tab: any) => void;
}

export default function UserDashboard({ currentUser, onSelectService, onNavigateToTab }: UserDashboardProps) {
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);
  const firstName = currentUser?.fullName?.trim().split(/\s+/)[0] || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const services = [
    { id: "printing" as const, title: "Print documents", desc: "Upload your files, choose how they should be printed and submit your order.", icon: Printer, tag: "POPULAR", accent: "amber" },
    { id: "cac" as const, title: "Business registration", desc: "Start or continue a business registration request with our team.", icon: Briefcase, tag: "BUSINESS", accent: "slate" },
    { id: "academy" as const, title: "Jovibe Academy", desc: "Explore practical technology training and manage your enrolment.", icon: GraduationCap, tag: "LEARNING", accent: "slate" },
  ];

  const shortcuts = [
    { label: "My records", detail: "Orders, receipts and documents", icon: Wallet, tab: "wallet" },
    { label: "My documents", detail: "Orders, files and receipts", icon: FolderOpen, tab: "wallet" },
    { label: "Track an order", detail: "Check your print progress", icon: Clock3, tab: "track" },
    { label: "Account settings", detail: "Profile and contact details", icon: Settings2, tab: "profile" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-9">
      <section className="relative overflow-hidden rounded-[30px] border border-zinc-200/80 dark:border-zinc-800 bg-[#171717] text-white px-6 py-8 sm:px-9 sm:py-10 shadow-[0_24px_70px_rgba(0,0,0,0.12)]">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-amber-300/20" />
        <div className="pointer-events-none absolute -right-5 -top-14 h-56 w-56 rounded-full border border-amber-300/15" />
        <div className="relative flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> Your Bato workspace
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{greeting}, {firstName}.</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">
              Your print orders, documents, account details and services — organised in one place.
            </p>
          </div>
          <button onClick={() => onNavigateToTab?.("profile")} className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 sm:self-auto">
            <UserRound className="h-4 w-4" /> Account settings <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shortcuts.map((item, index) => (
          <motion.button key={item.tab} type="button" onClick={() => onNavigateToTab?.(item.tab)}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
            className="group flex items-center gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-400/70 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f4ead8] text-[#8b642e] dark:bg-amber-400/10 dark:text-amber-300"><item.icon className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">{item.label}</span><span className="mt-1 block text-[11px] leading-4 text-zinc-500 dark:text-zinc-400">{item.detail}</span></span>
            <ChevronRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-amber-600" />
          </motion.button>
        ))}
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a17a3e]">Services</p><h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">What would you like to do?</h2><p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Choose a service to get started.</p></div>
          <span className="text-xs text-zinc-400">Bato Sam · Customer portal</span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {services.map((service, index) => (
            <motion.button key={service.id} type="button" onClick={() => onSelectService(service.id)}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.07 }}
              className="group relative flex min-h-[220px] flex-col rounded-[24px] border border-zinc-200/80 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-amber-400/70 hover:shadow-[0_18px_45px_rgba(28,25,23,0.09)] dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex w-full items-start justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4ead8] text-[#8b642e] dark:bg-amber-400/10 dark:text-amber-300"><service.icon className="h-6 w-6" /></span><span className="rounded-full border border-zinc-200 px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">{service.tag}</span></div>
              <div className="mt-auto pt-8"><h3 className="text-base font-semibold text-zinc-950 dark:text-white">{service.title}</h3><p className="mt-2 min-h-10 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{service.desc}</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#946b31] dark:text-amber-300">Open service <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span></div>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="rounded-[24px] border border-zinc-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"><ShieldCheck className="h-5 w-5" /></span><div><h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Your account, clearly organised</h2><p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Your document area keeps order records and receipts together. The separate deposit wallet will be enabled after its secure ledger is connected.</p></div></div>
        <div className="mt-5 flex flex-wrap gap-3"><button onClick={() => onNavigateToTab?.("wallet")} className="rounded-xl bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900">View my records</button><button onClick={() => onNavigateToTab?.("track")} className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:border-amber-400 dark:border-zinc-700 dark:text-zinc-200">Track an order</button></div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button onClick={() => setShowInvoiceModal(true)} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-left hover:border-amber-400 dark:border-zinc-800 dark:bg-zinc-900"><Receipt className="h-5 w-5 text-[#a17a3e]" /><span className="flex-1"><b className="block text-xs text-zinc-900 dark:text-white">Invoice & quotation</b><small className="text-[11px] text-zinc-500">Prepare a quote</small></span><ArrowUpRight className="h-4 w-4 text-zinc-400" /></button>
        <button onClick={() => setShowProofModal(true)} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-left hover:border-amber-400 dark:border-zinc-800 dark:bg-zinc-900"><Eye className="h-5 w-5 text-[#a17a3e]" /><span className="flex-1"><b className="block text-xs text-zinc-900 dark:text-white">Print proof preview</b><small className="text-[11px] text-zinc-500">Inspect finishing options</small></span><ArrowUpRight className="h-4 w-4 text-zinc-400" /></button>
        <button onClick={() => setShowVerificationModal(true)} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-left hover:border-amber-400 dark:border-zinc-800 dark:bg-zinc-900"><FileText className="h-5 w-5 text-[#a17a3e]" /><span className="flex-1"><b className="block text-xs text-zinc-900 dark:text-white">Document verification</b><small className="text-[11px] text-zinc-500">Open verification tools</small></span><ArrowUpRight className="h-4 w-4 text-zinc-400" /></button>
      </section>

      <InvoiceGeneratorModal isOpen={showInvoiceModal} onClose={() => setShowInvoiceModal(false)} initialClientName={currentUser?.fullName || ""} initialEmail={currentUser?.email || ""} initialPhone={currentUser?.phone || ""} />
      <DigitalVerificationModal isOpen={showVerificationModal} onClose={() => setShowVerificationModal(false)} />
      <InteractivePrintProofModal isOpen={showProofModal} onClose={() => setShowProofModal(false)} />
    </main>
  );
}
