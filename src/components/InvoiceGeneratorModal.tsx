import React, { useState } from "react";
import { 
  FileText, 
  Download, 
  Printer, 
  Send, 
  Plus, 
  Trash2, 
  Building, 
  CheckCircle2, 
  X, 
  ShieldCheck, 
  Receipt,
  Sparkles,
  QrCode,
  DollarSign
} from "lucide-react";
import { getPricingConfig } from "../utils/pricingConfig";

interface InvoiceItem {
  id: string;
  description: string;
  category: "PRINT" | "CAC" | "ACADEMY" | "BRANDING" | "CUSTOM";
  quantity: number;
  unitPrice: number;
}

interface InvoiceGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialClientName?: string;
  initialPhone?: string;
  initialEmail?: string;
}

export const InvoiceGeneratorModal: React.FC<InvoiceGeneratorModalProps> = ({
  isOpen,
  onClose,
  initialClientName = "",
  initialPhone = "",
  initialEmail = "",
}) => {
  const pricing = getPricingConfig();

  // Invoice Details State
  const [invoiceNumber, setInvoiceNumber] = useState(
    () => `BS-INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [invoiceType, setInvoiceType] = useState<"PROFORMA" | "TAX_INVOICE" | "OFFICIAL_QUOTATION">("TAX_INVOICE");
  const [currency, setCurrency] = useState<"NGN" | "USD">("NGN");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  });

  // Client Details
  const [clientName, setClientName] = useState(initialClientName || "Valued Corporate Partner");
  const [clientPhone, setClientPhone] = useState(initialPhone || "08012345678");
  const [clientEmail, setClientEmail] = useState(initialEmail || "client@domain.ng");
  const [clientAddress, setClientAddress] = useState("Lagos / Abuja / Port Harcourt, Nigeria");

  // Items State
  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: "item-1",
      description: "CAC Corporate Registration & Status Report Filing (LTD)",
      category: "CAC",
      quantity: 1,
      unitPrice: pricing.cacLtd || 60000,
    },
    {
      id: "item-2",
      description: "High-Volume Laser Document Production & Spiral Binding (100 pgs)",
      category: "PRINT",
      quantity: 5,
      unitPrice: 3500,
    },
  ]);

  // Discount & VAT state
  const [applyVat, setApplyVat] = useState(true);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [notes, setNotes] = useState(
    "Thank you for choosing BATO SAM Digital Enterprises. All digital filings are certified with the Corporate Affairs Commission. High-volume print jobs are inspected for color accuracy and bindery perfection."
  );

  if (!isOpen) return null;

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      description: "Digital Service / Print Production Task",
      category: "CUSTOM",
      quantity: 1,
      unitPrice: 5000,
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const vatAmount = applyVat ? taxableAmount * 0.075 : 0;
  const grandTotal = taxableAmount + vatAmount;

  const formatMoney = (amount: number) => {
    if (currency === "USD") {
      return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `₦${Math.round(amount).toLocaleString()}`;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendWhatsApp = () => {
    const message = `*BATO SAM DIGITAL ENTERPRISES - ${invoiceType.replace("_", " ")}*\n\n` +
      `*Invoice Ref:* ${invoiceNumber}\n` +
      `*Client:* ${clientName}\n` +
      `*Due Date:* ${dueDate}\n` +
      `*Total Payable:* ${formatMoney(grandTotal)}\n\n` +
      `*Items Summary:*\n` +
      items.map((it, idx) => `${idx + 1}. ${it.description} (x${it.quantity}) - ${formatMoney(it.quantity * it.unitPrice)}`).join("\n") +
      `\n\n*Bank Details:*\nBank: Moniepoint MFB\nAccount: 8138382701\nName: Bato Sam Enterprises\n\nThank you for your business!`;
    
    const encoded = encodeURIComponent(message);
    const cleanPhone = clientPhone.replace(/\D/g, "");
    const targetPhone = cleanPhone.startsWith("0") ? `234${cleanPhone.slice(1)}` : cleanPhone;
    window.open(`https://wa.me/${targetPhone || "2348138382701"}?text=${encoded}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-4xl bg-white dark:bg-zinc-950 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-6 print:m-0 print:border-none print:shadow-none">
        
        {/* Top Control Bar - Hidden on Print */}
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-900 text-white border-b border-zinc-800 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight uppercase flex items-center gap-2">
                Official Invoice & Quotation Studio
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  LIVE ENGINE
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400">
                Generate, customize, print, and dispatch certified commercial invoices with Nigerian tax compliance.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Print or Save PDF"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Print / PDF</span>
            </button>
            <button
              onClick={handleSendWhatsApp}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="Send to Client via WhatsApp"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dispatch WhatsApp</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-zinc-800 hover:bg-red-950 hover:text-red-400 text-zinc-400 flex items-center justify-center transition-all cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Invoice Generator Settings / Customizer - Hidden on Print */}
        <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800 print:hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1">
                Document Type
              </label>
              <select
                value={invoiceType}
                onChange={(e) => setInvoiceType(e.target.value as any)}
                className="w-full bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 dark:text-zinc-100"
              >
                <option value="TAX_INVOICE">Official Tax Invoice</option>
                <option value="PROFORMA">Pro-forma Invoice</option>
                <option value="OFFICIAL_QUOTATION">Commercial Quotation</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1">
                Currency
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCurrency("NGN")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
                    currency === "NGN"
                      ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm"
                      : "bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  NGN (₦)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
                    currency === "USD"
                      ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm"
                      : "bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  USD ($)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1">
                Client Full Name / Company
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Client Name"
                className="w-full bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-zinc-500 uppercase mb-1">
                Client Phone / WhatsApp
              </label>
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="080..."
                className="w-full bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        </div>

        {/* PRINTABLE OFFICIAL INVOICE PAPER CANVAS */}
        <div id="printable-invoice" className="p-8 sm:p-12 bg-white text-zinc-900 space-y-8 min-h-[600px] select-text">
          
          {/* Header & Logo */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-zinc-900 pb-8">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-amber-400 flex items-center justify-center font-black text-xl tracking-tighter border border-zinc-800 shadow-md">
                  BS
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-zinc-950 uppercase">
                    BATO SAM DIGITAL ENTERPRISES
                  </h1>
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest">
                    CAC Accredited Partner • Jovibe Tech Academy • Vanguard High-Speed Laser Print Hub
                  </p>
                </div>
              </div>

              <div className="text-xs text-zinc-600 space-y-0.5 pt-2">
                <p className="font-semibold">Suite 4, Vanguard Complex, Technology Hub, Nigeria</p>
                <p className="font-mono text-[11px]">TIN / Tax ID: 29840192-0001 • CAC RC: BN-3849102</p>
                <p className="font-mono text-[11px]">Helpline: +234 813 838 2701 • Web: www.batosam.ng</p>
              </div>
            </div>

            {/* Document Meta Badge */}
            <div className="sm:text-right space-y-1.5 self-stretch sm:self-auto bg-zinc-50 sm:bg-transparent p-4 sm:p-0 rounded-2xl border sm:border-0 border-zinc-200">
              <div className="inline-block px-3 py-1 bg-zinc-900 text-white rounded-lg text-xs font-black tracking-wider uppercase mb-1">
                {invoiceType.replace("_", " ")}
              </div>
              <p className="font-mono text-sm font-black text-zinc-950">{invoiceNumber}</p>
              <p className="text-xs text-zinc-500">Date: <span className="font-bold text-zinc-800">{new Date().toLocaleDateString("en-GB")}</span></p>
              <p className="text-xs text-zinc-500">Payment Due: <span className="font-bold text-zinc-800">{dueDate}</span></p>
            </div>
          </div>

          {/* Billed To / Client Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-zinc-50 p-6 rounded-2xl border border-zinc-200">
            <div>
              <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">
                Billed To (Client / Entity)
              </p>
              <h3 className="text-base font-black text-zinc-950">{clientName || "Valued Client"}</h3>
              <p className="text-xs text-zinc-600 mt-1">{clientAddress}</p>
              <p className="text-xs font-mono text-zinc-600 mt-0.5">Phone: {clientPhone || "N/A"}</p>
              <p className="text-xs font-mono text-zinc-600">Email: {clientEmail || "N/A"}</p>
            </div>

            <div className="sm:border-l sm:border-zinc-200 sm:pl-6 flex flex-col justify-between">
              <div>
                <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Settlement Pipeline
                </p>
                <div className="space-y-1 text-xs text-zinc-700">
                  <p className="font-bold text-zinc-900">Moniepoint MFB / OPay Digital</p>
                  <p className="font-mono text-xs font-semibold">Account Number: <span className="font-black text-zinc-950 text-sm">8138382701</span></p>
                  <p className="font-semibold text-[11px] text-zinc-500">Beneficiary: BATO SAM ENTERPRISES</p>
                </div>
              </div>

              <div className="pt-3 flex items-center gap-2 text-[11px] font-bold text-emerald-700">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Verified Direct Escrow Bank Gateway</span>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-zinc-900 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider">
                  <th className="py-3 px-2">#</th>
                  <th className="py-3 px-2">Service Specification & Details</th>
                  <th className="py-3 px-2 text-center w-24">Qty</th>
                  <th className="py-3 px-2 text-right w-36">Unit Price</th>
                  <th className="py-3 px-2 text-right w-36">Total Amount</th>
                  <th className="py-3 px-2 w-12 text-center print:hidden">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-xs font-semibold text-zinc-800">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-zinc-50">
                    <td className="py-3 px-2 font-mono text-zinc-400">{index + 1}</td>
                    <td className="py-3 px-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        className="w-full bg-transparent font-bold text-zinc-950 focus:outline-none focus:bg-amber-50 rounded px-1 -mx-1"
                      />
                    </td>
                    <td className="py-3 px-2 text-center">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-16 text-center font-mono font-bold bg-transparent focus:outline-none focus:bg-amber-50 rounded"
                      />
                    </td>
                    <td className="py-3 px-2 text-right font-mono">
                      <input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, "unitPrice", Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-28 text-right font-mono font-bold bg-transparent focus:outline-none focus:bg-amber-50 rounded"
                      />
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-black text-zinc-950">
                      {formatMoney(item.quantity * item.unitPrice)}
                    </td>
                    <td className="py-3 px-2 text-center print:hidden">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length <= 1}
                        className="text-zinc-400 hover:text-red-600 disabled:opacity-30 transition-colors p-1"
                        title="Remove Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Item Button - Print Hidden */}
          <div className="flex justify-between items-center print:hidden">
            <button
              type="button"
              onClick={addItem}
              className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-500" />
              <span>Add Custom Service Line</span>
            </button>

            <div className="flex items-center gap-4 text-xs font-bold text-zinc-600">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={applyVat}
                  onChange={(e) => setApplyVat(e.target.checked)}
                  className="rounded text-zinc-900 focus:ring-0"
                />
                <span>Include 7.5% Nigerian VAT</span>
              </label>

              <div className="flex items-center gap-2">
                <span>Discount %:</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                  className="w-14 px-2 py-1 bg-zinc-100 rounded-lg text-center font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Summary Totals & Official Seal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t-2 border-zinc-900">
            
            {/* Notes & Security Stamp */}
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Terms & Authorization Notes
                </p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full text-xs text-zinc-600 bg-transparent focus:bg-amber-50/50 p-2 rounded-lg border border-transparent focus:border-zinc-300 resize-none"
                />
              </div>

              {/* Guilloche & Security Seal Stamp */}
              <div className="flex items-center gap-4 pt-2">
                <div className="w-20 h-20 rounded-full border-4 border-amber-600/60 flex flex-col items-center justify-center text-center p-1 text-amber-700 bg-amber-50/30 rotate-[-6deg] shadow-inner">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-[7px] font-black uppercase tracking-tight leading-tight mt-0.5">
                    BATO SAM CERTIFIED
                  </span>
                  <span className="text-[6px] font-mono font-bold">ACC: 8138382701</span>
                </div>
                <div className="text-[11px] text-zinc-500">
                  <p className="font-bold text-zinc-800">Authorized Officer Signature</p>
                  <p className="font-serif italic text-base text-zinc-900 mt-1">Bato Samuel E.</p>
                  <p className="text-[10px] text-zinc-400">Managing Director • BATO SAM NG</p>
                </div>
              </div>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-200 text-zinc-600">
                <span>Subtotal (Gross)</span>
                <span className="font-mono font-bold text-zinc-900">{formatMoney(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between py-1 border-b border-zinc-200 text-emerald-700 font-bold">
                  <span>Special Client Discount ({discountPercent}%)</span>
                  <span className="font-mono">-{formatMoney(discountAmount)}</span>
                </div>
              )}

              {applyVat && (
                <div className="flex justify-between py-1 border-b border-zinc-200 text-zinc-600">
                  <span>Standard VAT (7.5%)</span>
                  <span className="font-mono font-bold text-zinc-900">{formatMoney(vatAmount)}</span>
                </div>
              )}

              <div className="flex justify-between items-center py-3 bg-zinc-900 text-white px-4 rounded-xl shadow-md">
                <span className="text-xs font-black uppercase tracking-wider">Total Net Payable</span>
                <span className="text-xl font-black font-mono tracking-tight text-amber-400">
                  {formatMoney(grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Action Footer - Hidden on Print */}
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-100 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 print:hidden">
          <p className="text-xs text-zinc-500 font-medium">
            Formatted to international A4 and standard letter print margins.
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSendWhatsApp}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Send via WhatsApp</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download & Print</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InvoiceGeneratorModal;
