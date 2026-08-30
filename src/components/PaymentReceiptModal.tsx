import React from "react";
import { PaymentReceipt, ReceiptData } from "./PaymentReceipt";
import { JobItem } from "../utils/localStorage";
import { X } from "lucide-react";

export interface PaymentReceiptModalProps {
  receipt?: ReceiptData | null;
  job?: JobItem | null;
  isOpen?: boolean;
  onClose: () => void;
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  receipt,
  job,
  isOpen = true,
  onClose,
}) => {
  // If isOpen is explicitly passed as false, or neither receipt nor job provided, do not render
  if (!isOpen && !receipt && !job) return null;
  if (isOpen === false) return null;
  if (!receipt && !job) return null;

  // Convert JobItem into ReceiptData if job is passed
  let activeReceipt: ReceiptData | null = receipt || null;
  if (!activeReceipt && job) {
    let title = "BATO SAM Service Receipt";
    let customerName = "Valued Customer";
    let serviceDetails = "General Bato Sam Digital Hub Service";
    let amount = job.totalCost || 2500;

    if (job.type === "PRINT_ORDER") {
      title = `Print Hub Order - ${job.fileName || "Document"}`;
      customerName = "Print Client";
      serviceDetails = `${job.jobType || "Print"} | ${job.pages || 1} Pages | ${job.colorMode || "B&W"} | ${job.finishing || "Standard"}`;
      amount = job.totalCost || 1200;
    } else if (job.type === "CAC_REGISTRATION") {
      title = `CAC Registration - ${job.businessName || "Corporate Filing"}`;
      customerName = "Corporate Client";
      serviceDetails = `Entity: ${job.entityType || "Business"} | Industry: ${job.industry || "General"}`;
      amount = job.totalCost || 28500;
    } else if (job.type === "ACADEMY_ENROLLMENT") {
      title = `Jovibe Tech Academy - ${job.course || "Bootcamp"}`;
      customerName = job.fullName || "Enrolled Candidate";
      serviceDetails = `Track: ${job.course || "Coding"} | Batch: ${job.preferredBatch || "Standard"}`;
      amount = job.totalCost || 45000;
    }

    activeReceipt = {
      id: job.id,
      title,
      amount,
      customerName,
      customerPhone: 'phone' in job ? (job as any).phone : undefined,
      customerEmail: 'email' in job ? (job as any).email : undefined,
      serviceDetails,
      timestamp: job.timestamp || new Date().toISOString(),
      status: job.status || "CONFIRMED",
      paymentRef: job.paymentRef || `REF-${job.id}`,
      whatsappMessage: job.whatsappMessage,
      styleVariant: "opay"
    };
  }

  if (!activeReceipt) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-200 print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-lg my-8 print:my-0 print:max-w-none">
        {/* Floating Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-3 -right-3 z-10 h-10 w-10 rounded-full bg-zinc-900 border-2 border-zinc-700 text-white hover:text-amber-400 hover:scale-105 transition-all cursor-pointer flex items-center justify-center shadow-2xl print:hidden"
          title="Close Modal"
        >
          <X className="h-5 w-5" />
        </button>

        <PaymentReceipt receipt={activeReceipt} onClose={onClose} showCloseButton={true} />
      </div>
    </div>
  );
};

export default PaymentReceiptModal;
