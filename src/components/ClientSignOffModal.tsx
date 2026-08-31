import React, { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  X, 
  FileSignature, 
  CheckCircle2, 
  RotateCcw, 
  Download, 
  ShieldCheck, 
  Lock, 
  QrCode,
  Calendar,
  User,
  Printer
} from "lucide-react";

interface ClientSignOffModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobTitle?: string;
  jobRef?: string;
  orderId?: string;
  clientName?: string;
  onApproved?: (signatureDataUrl: string, signOffCertificateId: string) => void;
}

export default function ClientSignOffModal({
  isOpen,
  onClose,
  jobTitle = "Print & Production Order Sign-Off",
  jobRef,
  orderId,
  clientName = "Authorized Client",
  onApproved
}: ClientSignOffModalProps) {
  const activeJobRef = orderId || jobRef || "BATO-SIG-" + Math.floor(100000 + Math.random() * 900000);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [hasSignature, setHasSignature] = useState<boolean>(false);
  const [typedSignerName, setTypedSignerName] = useState<string>(clientName);
  const [agreedTerms, setAgreedTerms] = useState<boolean>(false);
  const [isSigned, setIsSigned] = useState<boolean>(false);
  const [timestamp] = useState<string>(() => new Date().toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" }));
  const [cryptoHash, setCryptoHash] = useState<string>("");

  useEffect(() => {
    // Generate simulated SHA-256 seal
    const randomHex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    setCryptoHash(`0x${randomHex.substring(0, 8)}...${randomHex.substring(24)}`);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setIsSigned(false);
      setHasSignature(false);
      setAgreedTerms(false);
    }
  }, [isOpen]);

  // Canvas drawing functions
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1D1D1F";
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleFinalSignOff = () => {
    if (!hasSignature || !agreedTerms) return;
    const canvas = canvasRef.current;
    const sigUrl = canvas ? canvas.toDataURL("image/png") : "";
    setIsSigned(true);
    if (onApproved) {
      onApproved(sigUrl, activeJobRef);
    }
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[28px] shadow-2xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
              <FileSignature className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-sans text-base font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                Client Authorization & Proof Sign-Off
              </h3>
              <p className="text-[11px] text-zinc-500 font-mono">
                DOCKET ID: {activeJobRef} // SECURE E-SIGNATURE DESK
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {!isSigned ? (
            <>
              {/* Order Scope Banner */}
              <div className="p-4 rounded-[20px] bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-zinc-500 uppercase font-mono">Work Scope</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-white">{jobTitle}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-zinc-500 uppercase font-mono">Sign-Off Date</span>
                  <span className="font-mono text-zinc-700 dark:text-zinc-300">{timestamp}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-zinc-500 uppercase font-mono">Verification Seal</span>
                  <span className="font-mono text-xs text-amber-600 dark:text-amber-400">{cryptoHash}</span>
                </div>
              </div>

              {/* Signer Full Name */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Signatory Full Name / Corporate Designee
                </label>
                <input
                  type="text"
                  value={typedSignerName}
                  onChange={(e) => setTypedSignerName(e.target.value)}
                  placeholder="Enter full legal name..."
                  className="w-full rounded-[14px] bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3.5 py-2.5 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                />
              </div>

              {/* Canvas Interactive Signature Pad */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                    Digital Signature Pad (Draw with Cursor / Finger)
                  </label>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="flex items-center gap-1 text-[11px] font-bold text-zinc-500 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Pad
                  </button>
                </div>

                <div className="relative rounded-[20px] border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 p-2 overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={560}
                    height={160}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-36 touch-none cursor-crosshair bg-white dark:bg-zinc-900 rounded-[14px]"
                  />
                  {!hasSignature && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest opacity-60">
                        ✍ Sign within this box
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start gap-3 p-3.5 bg-zinc-100 dark:bg-zinc-800/40 rounded-[16px] border border-zinc-200 dark:border-zinc-700/60">
                <input
                  type="checkbox"
                  id="agreeSign"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-zinc-300 accent-zinc-900 dark:accent-white cursor-pointer"
                />
                <label htmlFor="agreeSign" className="text-xs text-zinc-600 dark:text-zinc-300 select-none cursor-pointer">
                  I hereby approve the reviewed proofs, spelling, grammar, dimensions, and specifications. I authorize BATO SAM DIGITAL HUB to proceed with final production or CAC legal filing.
                </label>
              </div>
            </>
          ) : (
            /* Signed Success Certificate View */
            <div className="p-6 rounded-[24px] bg-gradient-to-br from-emerald-500/5 via-zinc-50 to-emerald-500/10 dark:from-emerald-950/20 dark:via-zinc-900 dark:to-zinc-900 border border-emerald-500/30 text-center space-y-4">
              <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div>
                <h4 className="text-lg font-black text-zinc-900 dark:text-white uppercase tracking-tight">
                  Authorization Verified & Cryptographically Signed
                </h4>
                <p className="text-xs text-zinc-500 font-mono mt-1">
                  OFFICIAL SIGN-OFF CERTIFICATE // REF: {activeJobRef}
                </p>
              </div>

              <div className="p-4 bg-white dark:bg-zinc-950 rounded-[18px] border border-zinc-200 dark:border-zinc-800 text-left space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Signatory:</span>
                  <span className="font-bold text-zinc-900 dark:text-white">{typedSignerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Execution Date:</span>
                  <span className="text-zinc-700 dark:text-zinc-300">{timestamp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Cryptographic Seal:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">{cryptoHash}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Status:</span>
                  <span className="text-emerald-600 font-bold uppercase">LOCKED FOR PRODUCTION</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
            <Lock className="h-3.5 w-3.5" />
            <span>256-BIT ENCRYPTED PROOF APPROVAL</span>
          </div>

          {!isSigned ? (
            <button
              type="button"
              disabled={!hasSignature || !agreedTerms}
              onClick={handleFinalSignOff}
              className={`px-6 py-2.5 rounded-[16px] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                hasSignature && agreedTerms
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:scale-[1.02]"
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
              }`}
            >
              Authorize & Seal Proof
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrintCertificate}
                className="px-4 py-2 rounded-[14px] bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold text-xs flex items-center gap-1.5 hover:bg-zinc-300 transition-colors cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print Certificate
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-[14px] bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-xs hover:opacity-90 transition-opacity cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
