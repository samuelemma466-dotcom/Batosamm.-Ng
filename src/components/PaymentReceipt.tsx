import React, { useState } from "react";
import { CheckCircle2, Copy, Check, Printer, Share2, ShieldCheck, Download, ArrowLeft, ExternalLink, QrCode } from "lucide-react";

export interface ReceiptField {
  label: string;
  value: string;
}

export interface ReceiptData {
  id: string;
  title: string;
  amount: number;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  serviceDetails?: string;
  paymentMethod?: string;
  timestamp: string | number | Date;
  status?: string;
  paymentRef?: string;
  additionalFields?: ReceiptField[];
  whatsappMessage?: string;
  styleVariant?: "opay" | "palmpay" | "batosam";
}

interface PaymentReceiptProps {
  receipt: ReceiptData;
  onClose?: () => void;
  showCloseButton?: boolean;
}

export const PaymentReceipt: React.FC<PaymentReceiptProps> = ({
  receipt,
  onClose,
  showCloseButton = true,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeVariant, setActiveVariant] = useState<"opay" | "palmpay" | "batosam">(
    receipt.styleVariant || "opay"
  );

  const formattedAmount = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(receipt.amount || 0);

  const formattedDate = new Date(receipt.timestamp || Date.now()).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const refCode = receipt.paymentRef || receipt.id || `TXN-${Math.floor(100000000 + Math.random() * 900000000)}`;

  const handleCopyRef = () => {
    navigator.clipboard.writeText(refCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Color accents based on selected fintech template
  const themeStyles = {
    opay: {
      brandName: "OPay Instant Merchant",
      headerBg: "bg-[#00B875]",
      headerText: "text-white",
      badgeBg: "bg-emerald-500/10 text-[#00B875] border-[#00B875]/20",
      accentText: "text-[#00B875]",
      buttonBg: "bg-[#00B875] hover:bg-[#009e64] text-white",
      secondaryBorder: "border-[#00B875]/30",
    },
    palmpay: {
      brandName: "PalmPay Direct",
      headerBg: "bg-[#6C2BD9]",
      headerText: "text-white",
      badgeBg: "bg-purple-500/10 text-[#6C2BD9] border-[#6C2BD9]/20",
      accentText: "text-[#6C2BD9]",
      buttonBg: "bg-[#6C2BD9] hover:bg-[#5821b8] text-white",
      secondaryBorder: "border-[#6C2BD9]/30",
    },
    batosam: {
      brandName: "Bato Sam Official Ledger",
      headerBg: "bg-[#1D1D1F]",
      headerText: "text-[#D4AF37]",
      badgeBg: "bg-amber-500/10 text-[#D4AF37] border-[#D4AF37]/30",
      accentText: "text-[#D4AF37]",
      buttonBg: "bg-[#1D1D1F] hover:bg-zinc-800 text-white border border-[#D4AF37]/40",
      secondaryBorder: "border-[#D4AF37]/30",
    },
  };

  const currentTheme = themeStyles[activeVariant];

  return (
    <div className="w-full max-w-md mx-auto text-zinc-900 font-sans print:max-w-none print:w-full">
      {/* Interactive Variant Switcher (Hidden in print) */}
      <div className="flex items-center justify-between gap-2 mb-4 print:hidden bg-zinc-200/60 dark:bg-zinc-900 p-1.5 rounded-2xl border border-zinc-300/60 dark:border-zinc-800">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 pl-2 font-mono">
          Receipt Layout:
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setActiveVariant("opay")}
            className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeVariant === "opay"
                ? "bg-[#00B875] text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            OPay Style
          </button>
          <button
            type="button"
            onClick={() => setActiveVariant("palmpay")}
            className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeVariant === "palmpay"
                ? "bg-[#6C2BD9] text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            PalmPay Style
          </button>
          <button
            type="button"
            onClick={() => setActiveVariant("batosam")}
            className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeVariant === "batosam"
                ? "bg-zinc-900 text-[#D4AF37] shadow-sm border border-[#D4AF37]/30"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            Institutional
          </button>
        </div>
      </div>

      {/* THE OFFICIAL RECEIPT PAPER CARD */}
      <div id="printable-receipt-card" className="bg-white rounded-[28px] border border-zinc-200/90 shadow-2xl overflow-hidden relative print:shadow-none print:border-zinc-400">
        
        {/* Top Header Banner */}
        <div className={`${currentTheme.headerBg} ${currentTheme.headerText} p-6 text-center relative transition-colors duration-300`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-xs">
                ₦
              </div>
              <span className="text-[11px] font-black uppercase tracking-widest font-mono opacity-90">
                {currentTheme.brandName}
              </span>
            </div>

            <div className="flex items-center gap-1 bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider">
              <ShieldCheck className="h-3 w-3 text-emerald-300" />
              <span>Official Receipt</span>
            </div>
          </div>

          <div className="pt-2 pb-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/80 font-mono">
              Total Amount Paid
            </p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-1 font-mono">
              {formattedAmount}
            </h2>
          </div>

          {/* Success Badge */}
          <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mt-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 fill-emerald-500" />
            <span>Transaction Successful</span>
          </div>
        </div>

        {/* Receipt Content Body */}
        <div className="p-6 space-y-5 bg-white">
          
          {/* Key Reference & Copy */}
          <div className="bg-zinc-50 rounded-2xl p-3.5 border border-zinc-200/80 flex items-center justify-between">
            <div>
              <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-widest block">
                Transaction Reference
              </span>
              <span className="text-xs font-mono font-black text-zinc-900 block mt-0.5">
                {refCode}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyRef}
              className="p-2 hover:bg-zinc-200/80 text-zinc-600 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold uppercase border-0 print:hidden"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-mono">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span className="font-mono">Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Structured Particulars Ledger */}
          <div className="space-y-3 font-sans text-xs">
            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium">Service / Description</span>
              <span className="font-extrabold text-zinc-900 text-right max-w-[200px] truncate">
                {receipt.title}
              </span>
            </div>

            {receipt.serviceDetails && (
              <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
                <span className="text-zinc-500 font-medium">Particulars</span>
                <span className="font-bold text-zinc-800 text-right max-w-[210px] leading-snug">
                  {receipt.serviceDetails}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium">Payer Name</span>
              <span className="font-extrabold text-zinc-900 text-right">
                {receipt.customerName || "Valued Client"}
              </span>
            </div>

            {(receipt.customerPhone || receipt.customerEmail) && (
              <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
                <span className="text-zinc-500 font-medium">Contact Details</span>
                <span className="font-mono text-zinc-700 text-right">
                  {receipt.customerPhone || receipt.customerEmail}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium">Merchant Beneficiary</span>
              <span className="font-extrabold text-zinc-900 text-right">
                BATO SAM NIG LTD
              </span>
            </div>

            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium">Payment Channel</span>
              <span className="font-mono font-bold text-emerald-600 text-right">
                {receipt.paymentMethod || "Direct Settlement"}
              </span>
            </div>

            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-500 font-medium">Date & Time</span>
              <span className="font-mono text-zinc-600 text-right text-[11px]">
                {formattedDate}
              </span>
            </div>

            {/* Custom Extra Fields */}
            {receipt.additionalFields && receipt.additionalFields.map((field, idx) => (
              <div key={idx} className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
                <span className="text-zinc-500 font-medium">{field.label}</span>
                <span className="font-extrabold text-zinc-900 text-right">
                  {field.value}
                </span>
              </div>
            ))}
          </div>

          {/* Institutional Stamp & Visual Barcode Area */}
          <div className="pt-3 border-t border-dashed border-zinc-200 text-center space-y-3">
            <div className="flex items-center justify-between bg-zinc-50 p-3 rounded-xl border border-zinc-100">
              <div className="text-left space-y-0.5">
                <p className="text-[9px] font-mono font-extrabold uppercase text-zinc-800">
                  Audit Ledger Security Stamp
                </p>
                <p className="text-[8px] text-zinc-400 font-mono">
                  AUTHENTICATED BY BATO SAM CLOUD LEDGER
                </p>
              </div>
              <div className="h-9 w-9 rounded-full border-2 border-emerald-500/40 p-0.5 flex items-center justify-center bg-emerald-50 text-emerald-600">
                <QrCode className="h-5 w-5" />
              </div>
            </div>

            {/* Simulated Barcode */}
            <div className="space-y-1">
              <div className="h-7 w-full flex items-center justify-center gap-0.5 opacity-70">
                {[4, 2, 6, 1, 8, 3, 2, 7, 1, 5, 3, 9, 2, 4, 1, 6, 8, 2, 5, 1, 7, 3, 2, 6].map((w, i) => (
                  <div
                    key={i}
                    className="bg-zinc-900 h-full rounded-sm"
                    style={{ width: `${w * 1.5}px` }}
                  />
                ))}
              </div>
              <p className="text-[8px] font-mono tracking-widest text-zinc-400 uppercase">
                {refCode} • DIGITAL VERIFIED SLIP
              </p>
            </div>
          </div>

          {/* Jagged / Tear Edge Design at bottom */}
          <div className="w-full flex justify-between gap-1 pt-1 opacity-20">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="h-2 w-2 rounded-full bg-zinc-800 shrink-0" />
            ))}
          </div>
        </div>

        {/* Action Controls Section (Hidden in Print) */}
        <div className="p-5 bg-zinc-50 border-t border-zinc-200/80 space-y-2.5 print:hidden">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className={`w-full py-3 px-4 rounded-xl font-mono text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${currentTheme.buttonBg}`}
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save PDF</span>
            </button>

            {receipt.whatsappMessage ? (
              <a
                href={receipt.whatsappMessage}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 text-center"
              >
                <Share2 className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleCopyRef}
                className="w-full py-3 px-4 rounded-xl bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-mono text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Copy className="h-4 w-4" />
                <span>{copied ? "Copied Ref!" : "Copy Ref"}</span>
              </button>
            )}
          </div>

          {showCloseButton && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-full text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest hover:text-zinc-600 transition-colors py-1 cursor-pointer bg-transparent border-0 text-center"
            >
              ← Close Receipt View
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
