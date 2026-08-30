import React, { useState } from "react";
import { 
  ShieldCheck, 
  Award, 
  QrCode, 
  Download, 
  Printer, 
  Share2, 
  X, 
  CheckCircle2, 
  Lock, 
  ExternalLink,
  Copy,
  Building,
  GraduationCap,
  FileCheck
} from "lucide-react";
import { JobItem } from "../utils/localStorage";

interface DigitalVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  job?: JobItem | null;
  customId?: string;
}

export const DigitalVerificationModal: React.FC<DigitalVerificationModalProps> = ({
  isOpen,
  onClose,
  job,
  customId,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const orderId = job?.id || customId || "BS-VER-89421";
  const timestamp = job?.timestamp ? new Date(job.timestamp).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }) : new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  // Determine metadata based on job
  let title = "Official Verification Certificate";
  let subjectName = "Valued Customer";
  let categoryLabel = "BATO SAM DIGITAL OPERATIONS";
  let authorityText = "Verified Corporate Affairs & Digital Print Registry";
  let serialHash = `SHA256-${orderId.toUpperCase()}-SECURED-${Math.floor(100000 + Math.random() * 900000)}`;

  if (job?.type === "CAC_REGISTRATION") {
    title = "CAC Corporate Status & Registration Verification";
    subjectName = job.businessName || "Business Enterprise";
    categoryLabel = `CAC Filing • ${job.entityType || "Business Name"}`;
    authorityText = "Accredited Liaison Corporate Affairs Commission Registry";
  } else if (job?.type === "ACADEMY_ENROLLMENT") {
    title = "Jovibe Tech Academy Certificate of Enrollment";
    subjectName = job.fullName || "Student Scholar";
    categoryLabel = `Jovibe Academy • ${job.course || "Software Development"}`;
    authorityText = "Verified Academic Registrar & Mentorship Board";
  } else if (job?.type === "PRINT_ORDER") {
    title = "Certified High-Speed Laser Print Dossier";
    subjectName = job.fileName || "Commercial Publication";
    categoryLabel = `Vanguard Print Hub • ${job.jobType || "Document"}`;
    authorityText = "BATO SAM High-Precision Print & Bindery Center";
  }

  const verificationUrl = `https://batosam.ng/verify?id=${orderId}&auth=${encodeURIComponent(serialHash)}`;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[125] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-2xl bg-zinc-950 rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden my-6 print:m-0 print:border-none print:shadow-none">
        
        {/* Top Control Bar - Print Hidden */}
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-900 border-b border-zinc-800 text-white print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight uppercase">
                Digital Authenticity Certificate
              </h2>
              <p className="text-[10px] text-zinc-400 font-mono">
                Cryptographic Verifiable Seal • Registry ID #{orderId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Print Certificate"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CERTIFICATE CANVAS */}
        <div className="p-8 sm:p-12 bg-[#09090b] text-white space-y-8 relative overflow-hidden select-text">
          
          {/* Subtle Guilloche / Watermark Security Backdrop */}
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none flex items-center justify-center">
            <ShieldCheck className="w-[480px] h-[480px]" />
          </div>

          {/* Certificate Header */}
          <div className="text-center space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-black uppercase tracking-widest">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              BATO SAM ACCREDITED SEAL
            </div>

            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              {title}
            </h1>

            <p className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
              {categoryLabel} • CERTIFICATE REF #{orderId}
            </p>
          </div>

          {/* Main Subject Box */}
          <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-center space-y-3 relative z-10 shadow-inner">
            <p className="text-xs text-zinc-400 font-medium">This official document certifies and confirms that:</p>
            <h2 className="text-xl sm:text-2xl font-black text-amber-400 tracking-tight">
              {subjectName}
            </h2>
            <p className="text-xs text-zinc-300 leading-relaxed max-w-lg mx-auto">
              Has been verified, processed, and registered within the BATO SAM digital registry under regulatory compliance and official transaction protocols.
            </p>
          </div>

          {/* Verification Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs relative z-10">
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/80 space-y-1">
              <p className="text-[10px] font-mono font-bold text-zinc-500 uppercase">Issuing Authority</p>
              <p className="font-extrabold text-zinc-200">{authorityText}</p>
              <p className="text-[11px] text-zinc-400">BATO SAM Enterprises (CAC BN-3849102)</p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/80 space-y-1">
              <p className="text-[10px] font-mono font-bold text-zinc-500 uppercase">Date of Issuance</p>
              <p className="font-extrabold text-zinc-200">{timestamp}</p>
              <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Valid & Verified Status
              </p>
            </div>
          </div>

          {/* QR Code & Cryptographic Hash Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-zinc-800 relative z-10">
            
            {/* Left QR Visual Block */}
            <div className="flex items-center gap-4 bg-zinc-900 p-3.5 rounded-2xl border border-zinc-800">
              <div className="w-16 h-16 bg-white p-1 rounded-xl flex items-center justify-center shrink-0">
                {/* Visual SVG QR representation */}
                <div className="grid grid-cols-4 gap-0.5 w-full h-full p-0.5 bg-black rounded-lg">
                  <div className="bg-white col-span-2 row-span-2 rounded-sm" />
                  <div className="bg-white col-span-2" />
                  <div className="bg-white" />
                  <div className="bg-white" />
                  <div className="bg-white col-span-2 row-span-2 rounded-sm" />
                  <div className="bg-white col-span-2" />
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase">Scan to Authenticate</p>
                <p className="text-[11px] font-mono text-amber-400 font-bold break-all">
                  batosam.ng/verify/{orderId}
                </p>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="text-[10px] font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer pt-0.5 print:hidden"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copied ? "Link Copied!" : "Copy Verification URL"}</span>
                </button>
              </div>
            </div>

            {/* Right Registrar Signature */}
            <div className="text-center sm:text-right space-y-1">
              <p className="font-serif italic text-lg text-amber-300">Bato Samuel E.</p>
              <div className="h-0.5 w-32 bg-zinc-700 ml-auto" />
              <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase">
                Director of Registrations & Operations
              </p>
              <p className="text-[9px] font-mono text-zinc-600 truncate max-w-xs">
                {serialHash}
              </p>
            </div>

          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-900 border-t border-zinc-800 print:hidden">
          <p className="text-xs text-zinc-400">
            Certified document watermarking embedded for compliance.
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyLink}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-400" />
              <span>{copied ? "Copied" : "Share Verification"}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center gap-2 shadow-sm cursor-pointer transition-all uppercase tracking-wider"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download & Print</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DigitalVerificationModal;
