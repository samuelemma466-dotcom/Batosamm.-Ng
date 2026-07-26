import React from "react";
import { PaymentReceipt, ReceiptData } from "./PaymentReceipt";
import { X } from "lucide-react";

interface PaymentReceiptModalProps {
  receipt: ReceiptData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  receipt,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !receipt) return null;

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

        <PaymentReceipt receipt={receipt} onClose={onClose} showCloseButton={true} />
      </div>
    </div>
  );
};
