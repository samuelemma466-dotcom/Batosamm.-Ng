import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  User,
  ShieldCheck,
  Image,
  Paperclip,
  CheckCircle2,
  Clock,
  Sparkles,
  X,
  ChevronRight,
  PhoneCall,
  FileText,
  Printer,
  CreditCard,
  Plus,
  Trash2,
  Upload,
  Download,
  Check,
  Loader2,
  Building2,
  DollarSign,
  SlidersHorizontal,
  ArrowRight,
  FileCheck
} from "lucide-react";
import { saveJob, PrintJob } from "../utils/localStorage";

interface ReferenceFile {
  id: string;
  name: string;
  size: string;
  type: string;
  url?: string;
}

interface QuoteItem {
  description: string;
  amount: number;
}

interface ProjectQuote {
  quoteId: string;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  totalCost: number;
  estimatedLeadTime: string;
  createdAt: string;
  isAccepted: boolean;
  isPaid: boolean;
  jobTicketId?: string;
}

interface ChatMessage {
  id: string;
  sender: "staff" | "client";
  senderName: string;
  avatar?: string;
  text: string;
  timestamp: string;
  designSpecTag?: string;
  attachment?: ReferenceFile;
  quoteProposal?: ProjectQuote;
}

interface StaffMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  status: "Online" | "In Workshop" | "Busy";
  specialty: string;
}

interface ProductionDiscussionRoomProps {
  isOpen: boolean;
  onClose: () => void;
  customerName?: string;
  customerEmail?: string;
  onJobCreated?: (newJob: PrintJob) => void;
}

const STAFF_MEMBERS: StaffMember[] = [
  {
    id: "staff-1",
    name: "Engr. Bato Sam",
    role: "Lead Print Technologist & Director",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    status: "Online",
    specialty: "Large Format, UV Coating & Offset Calibration"
  },
  {
    id: "staff-2",
    name: "Chidimma Okoro",
    role: "Senior Graphic Designer",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    status: "Online",
    specialty: "Wedding Invitations, Typography & Vector Design"
  },
  {
    id: "staff-3",
    name: "Victor Lawson",
    role: "Pre-Press & Finishing Tech",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    status: "In Workshop",
    specialty: "Plastic ID Cards, Gold Foil & Hardback Binding"
  }
];

const PROJECT_CATEGORIES = [
  { id: "Banners & Large Format", label: "🚩 Banners & Vinyl", staffId: "staff-1", defaultBasePrice: 25.0 },
  { id: "Wedding Invitations", label: "💌 Wedding Invitations", staffId: "staff-2", defaultBasePrice: 45.0 },
  { id: "Plastic ID Cards", label: "🪪 Corporate ID Cards", staffId: "staff-3", defaultBasePrice: 30.0 },
  { id: "Business Cards", label: "🎴 Business Cards & Foil", staffId: "staff-2", defaultBasePrice: 20.0 },
  { id: "Event Programs", label: "📖 Event Programs & Catalogs", staffId: "staff-1", defaultBasePrice: 35.0 },
  { id: "Custom Packaging", label: "🏷️ Custom Packaging & Box", staffId: "staff-1", defaultBasePrice: 50.0 },
  { id: "Conceptual Print Project", label: "💡 Conceptual Custom Project", staffId: "staff-1", defaultBasePrice: 40.0 }
];

export default function ProductionDiscussionRoom({
  isOpen,
  onClose,
  customerName = "Valued Client",
  customerEmail = "client@example.com",
  onJobCreated
}: ProductionDiscussionRoomProps) {
  // Consultation Project Specs
  const [projectCategory, setProjectCategory] = useState("Conceptual Print Project");
  const [projectTitle, setProjectTitle] = useState("New Conceptual Print Project");
  const [quantity, setQuantity] = useState(250);
  const [paperStock, setPaperStock] = useState("300gsm Velvet Card");
  const [finishing, setFinishing] = useState("Gold Foil Stamping + Spot UV");
  const [dimensions, setDimensions] = useState("Standard A4 (210 x 297 mm)");
  const [targetLeadTime, setTargetLeadTime] = useState("Standard 3-5 Days");
  const [customNotes, setCustomNotes] = useState("");

  // Room State
  const [assignedStaff, setAssignedStaff] = useState<StaffMember>(STAFF_MEMBERS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [referenceFiles, setReferenceFiles] = useState<ReferenceFile[]>([]);
  const [activeQuote, setActiveQuote] = useState<ProjectQuote | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "bank" | "wallet">("card");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "specs">("chat");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize consultation session on open or category switch
  useEffect(() => {
    if (isOpen) {
      // Auto assign appropriate specialist based on category
      const matchedCat = PROJECT_CATEGORIES.find((c) => c.id === projectCategory);
      const staffId = matchedCat?.staffId || "staff-1";
      const staff = STAFF_MEMBERS.find((s) => s.id === staffId) || STAFF_MEMBERS[0];
      setAssignedStaff(staff);

      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setMessages([
        {
          id: "m-welcome-1",
          sender: "staff",
          senderName: staff.name,
          text: `Hello ${customerName}! Welcome to the Standalone Project Consultation Portal. I'm ${staff.name}, ${staff.role}.`,
          timestamp: now
        },
        {
          id: "m-welcome-2",
          sender: "staff",
          senderName: staff.name,
          text: `This portal is an independent space for us to collaborate on your conceptual project "${projectCategory}". Feel free to share your vision, uploaded reference artwork, font choices, or finishing desires. Once we agree on the scope, I will issue an official quote so we can launch production!`,
          timestamp: now
        }
      ]);
      setActiveQuote(null);
    }
  }, [isOpen, projectCategory, customerName]);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!isOpen) return null;

  const quickConsultPrompts = [
    "Generate Official Price Quote",
    "Request Paper & Finishing Samples",
    "Upload Reference Design Artwork",
    "Discuss Express Lead Time",
    "Lock Final Project Specs"
  ];

  // Handle uploading reference file in discussion room
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newRefFile: ReferenceFile = {
      id: `ref-${Date.now()}`,
      name: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      type: file.type || "Document",
      url: URL.createObjectURL(file)
    };

    setReferenceFiles((prev) => [...prev, newRefFile]);

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newMsg: ChatMessage = {
      id: `msg-file-${Date.now()}`,
      sender: "client",
      senderName: customerName,
      text: `Uploaded reference file for project concept: "${file.name}"`,
      timestamp: now,
      attachment: newRefFile
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsTyping(true);

    // Staff response to upload
    setTimeout(() => {
      setIsTyping(false);
      const replyTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-staff-file-${Date.now()}`,
          sender: "staff",
          senderName: assignedStaff.name,
          text: `Received reference asset "${file.name}". I'm analyzing the graphic resolution and color profiles. It looks great for our high-precision press!`,
          timestamp: replyTime
        }
      ]);
    }, 1200);
  };

  // Generate an official quote based on drafted specs
  const triggerStaffQuoteGeneration = (customNote?: string) => {
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      const catObj = PROJECT_CATEGORIES.find((c) => c.id === projectCategory);
      const baseUnitRate = catObj ? catObj.defaultBasePrice : 35.0;

      const basePrintingCost = Math.round(quantity * (baseUnitRate / 100));
      const finishingCost = finishing !== "None" ? 15.0 : 0.0;
      const prePressSetup = 10.0;
      const subtotal = Math.max(25.0, basePrintingCost + finishingCost + prePressSetup);
      const discount = quantity >= 500 ? subtotal * 0.1 : 0.0;
      const totalCost = Number((subtotal - discount).toFixed(2));

      const quote: ProjectQuote = {
        quoteId: `Q-BATOSAM-${Math.floor(100000 + Math.random() * 900000)}`,
        items: [
          { description: `${projectCategory} (${quantity} units @ $${(baseUnitRate / 100).toFixed(2)}/ea)`, amount: basePrintingCost },
          { description: `Custom Finishing: ${finishing}`, amount: finishingCost },
          { description: `Pre-Press File Calibration & Color Proofing`, amount: prePressSetup }
        ],
        subtotal,
        discount,
        totalCost,
        estimatedLeadTime: targetLeadTime,
        createdAt: now,
        isAccepted: false,
        isPaid: false
      };

      setActiveQuote(quote);

      const staffMessageText = customNote
        ? customNote
        : `I've compiled our agreed specifications into an official project quote (${quote.quoteId}). Please review the pricing breakdown below. You can accept and pay directly to launch production!`;

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-quote-${Date.now()}`,
          sender: "staff",
          senderName: assignedStaff.name,
          text: staffMessageText,
          timestamp: now,
          quoteProposal: quote
        }
      ]);
    }, 1500);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const messageContent = inputText.trim();
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "client",
      senderName: customerName,
      text: messageContent,
      timestamp: now
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    setIsTyping(true);

    // If message mentions quote or pricing
    if (
      messageContent.toLowerCase().includes("quote") ||
      messageContent.toLowerCase().includes("price") ||
      messageContent.toLowerCase().includes("cost") ||
      messageContent.toLowerCase().includes("estimate")
    ) {
      triggerStaffQuoteGeneration();
      return;
    }

    // Standard Staff Reply
    setTimeout(() => {
      setIsTyping(false);
      const replyTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      let staffReply = `Understood! I've logged these parameters into our pre-production specification sheet for "${projectTitle}".`;

      if (messageContent.toLowerCase().includes("sample") || messageContent.toLowerCase().includes("paper")) {
        staffReply = `We use premium 300gsm silk card and 800gsm duplex boards. I can attach a digital texture swatch proof for you right here.`;
      } else if (messageContent.toLowerCase().includes("time") || messageContent.toLowerCase().includes("express") || messageContent.toLowerCase().includes("delivery")) {
        staffReply = `Our standard turnaround is 3-5 working days, but we offer 24-hour priority rush printing for urgent events!`;
      } else if (messageContent.toLowerCase().includes("foil") || messageContent.toLowerCase().includes("uv")) {
        staffReply = `Metallic gold foil and spot UV embossing give invitations and cards an unmistakable luxury feel! I'll include the precision mask in our quote.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-staff-${Date.now()}`,
          sender: "staff",
          senderName: assignedStaff.name,
          text: staffReply,
          timestamp: replyTime
        }
      ]);
    }, 1200);
  };

  // Complete Payment & Transition to Production Workflow
  const handleConfirmQuotePayment = () => {
    if (!activeQuote) return;

    setIsProcessingPayment(true);

    setTimeout(() => {
      setIsProcessingPayment(false);
      setShowPaymentModal(false);

      const generatedTicketId = `PRT-2026-CONSULT-${Math.floor(100000 + Math.random() * 900000)}`;

      // Save job into local storage for production tracking
      const newJob: PrintJob = {
        id: generatedTicketId,
        type: "PRINT_ORDER",
        jobType: projectCategory as any,
        fileName: referenceFiles[0]?.name || `${projectTitle.replace(/\s+/g, "_")}_Proof.pdf`,
        pages: 1,
        colorMode: "Color",
        finishing: finishing,
        instructions: `Consultation Project: ${projectTitle}. Specs: ${quantity} units, ${paperStock}, ${dimensions}, Lead Time: ${targetLeadTime}.`,
        totalCost: activeQuote.totalCost,
        status: "Pending Printing",
        timestamp: new Date().toISOString(),
        whatsappMessage: `Consultation Order Paid ($${activeQuote.totalCost}). Ticket #${generatedTicketId}`,
        paymentRef: `PAY-CONSULT-${Date.now()}`,
        assignedToName: assignedStaff.name
      };

      saveJob(newJob);

      // Update quote state
      const updatedQuote = {
        ...activeQuote,
        isAccepted: true,
        isPaid: true,
        jobTicketId: generatedTicketId
      };
      setActiveQuote(updatedQuote);

      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      // Add success message to chat
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-paid-${Date.now()}`,
          sender: "staff",
          senderName: assignedStaff.name,
          text: `🎉 PAYMENT CONFIRMED! Quote ${activeQuote.quoteId} has been authorized. Job Ticket #${generatedTicketId} is created and transferred directly into our active press spooling queue!`,
          timestamp: now,
          quoteProposal: updatedQuote
        }
      ]);

      if (onJobCreated) {
        onJobCreated(newJob);
      }
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col h-[720px] max-h-[95vh]">
        
        {/* Top Standalone Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shrink-0">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-sans text-sm sm:text-base font-black tracking-wide text-white">
                  Standalone Project Consultation Portal
                </h3>
                <span className="bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border border-emerald-500/30">
                  Pre-Production Space
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium">
                Direct Real-Time Consultation & Specs Drafting with BATOSAM Print Technologists
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Tab Switcher */}
            <div className="flex sm:hidden bg-slate-800 p-0.5 rounded-xl border border-slate-700">
              <button
                onClick={() => setActiveTab("chat")}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${activeTab === "chat" ? "bg-blue-600 text-white" : "text-slate-400"}`}
              >
                Chat
              </button>
              <button
                onClick={() => setActiveTab("specs")}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${activeTab === "specs" ? "bg-blue-600 text-white" : "text-slate-400"}`}
              >
                Specs & Quote
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              title="Close Portal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Conceptual Category Selector Bar */}
        <div className="bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            Project Concept:
          </span>
          {PROJECT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setProjectCategory(cat.id);
                setProjectTitle(`New ${cat.id}`);
              }}
              className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer ${
                projectCategory === cat.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Main Content Area (Split Chat & Specs Panel) */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 overflow-hidden">
          
          {/* LEFT: Live Conversation Room (Col 7/12) */}
          <div className={`sm:col-span-7 flex flex-col border-r border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 ${activeTab === "specs" ? "hidden sm:flex" : "flex"}`}>
            
            {/* Assigned Specialist Banner */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <img
                    src={assignedStaff.avatar}
                    alt={assignedStaff.name}
                    className="h-8 w-8 rounded-full object-cover border border-blue-500"
                  />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-slate-900 dark:text-white">{assignedStaff.name}</span>
                    <span className="text-[9px] font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.2 rounded">
                      Assigned Specialist
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-medium">{assignedStaff.role}</p>
                </div>
              </div>

              <button
                onClick={() => triggerStaffQuoteGeneration()}
                className="inline-flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold px-3 py-1.5 rounded-xl border border-amber-500/30 transition-all cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-amber-500" />
                <span>Generate Staff Quote</span>
              </button>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === "client" ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 text-[9px] font-bold text-slate-400">
                    <span>{msg.senderName}</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[88%] rounded-[20px] p-3.5 text-xs font-medium leading-relaxed shadow-xs ${
                      msg.sender === "client"
                        ? "bg-blue-600 text-white rounded-tr-xs"
                        : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-xs"
                    }`}
                  >
                    {msg.text}

                    {/* Attached Reference File Card inside chat */}
                    {msg.attachment && (
                      <div className="mt-2.5 p-2.5 bg-black/10 dark:bg-white/10 rounded-xl border border-white/20 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-amber-300 shrink-0" />
                        <div className="truncate flex-1">
                          <p className="text-[10px] font-bold truncate">{msg.attachment.name}</p>
                          <p className="text-[8px] opacity-80">{msg.attachment.size}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Interactive Staff Quote Proposal Card in Chat */}
                  {msg.quoteProposal && (
                    <div className="mt-3 w-full max-w-sm bg-white dark:bg-slate-900 border-2 border-amber-500/40 rounded-2xl p-4 shadow-lg animate-in zoom-in-95 duration-200">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                        <div className="flex items-center gap-1.5">
                          <FileCheck className="h-4 w-4 text-amber-500" />
                          <span className="text-xs font-black text-slate-900 dark:text-white">
                            OFFICIAL PROJECT QUOTE
                          </span>
                        </div>
                        <span className="font-mono text-[9px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-900">
                          {msg.quoteProposal.quoteId}
                        </span>
                      </div>

                      {/* Items Breakdown */}
                      <div className="space-y-1.5 text-[10px] mb-3">
                        {msg.quoteProposal.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                            <span>{item.description}</span>
                            <span className="font-bold">${item.amount.toFixed(2)}</span>
                          </div>
                        ))}
                        {msg.quoteProposal.discount > 0 && (
                          <div className="flex justify-between text-emerald-600 font-bold">
                            <span>Volume Discount (10%)</span>
                            <span>-${msg.quoteProposal.discount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="border-t border-slate-100 dark:border-slate-800 pt-1.5 flex justify-between items-center text-xs font-black text-slate-900 dark:text-white">
                          <span>Total Project Price:</span>
                          <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                            ${msg.quoteProposal.totalCost.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Status / CTA */}
                      {msg.quoteProposal.isPaid ? (
                        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-2.5 text-center">
                          <p className="text-[10px] font-black text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                            Quote Paid • Job #{msg.quoteProposal.jobTicketId}
                          </p>
                          <p className="text-[8px] text-emerald-600/80 font-medium mt-0.5">
                            Transferred directly to Press Spooling Queue
                          </p>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowPaymentModal(true)}
                          className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-2.5 text-xs font-bold transition-all shadow-md cursor-pointer"
                        >
                          <CreditCard className="h-4 w-4" />
                          <span>Accept Quote & Pay to Start Production</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex flex-col items-start">
                  <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 mb-1">
                    <span>{assignedStaff.name} is typing...</span>
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-bounce" />
                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Design Spec Chips */}
            <div className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {quickConsultPrompts.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      if (chip === "Generate Official Price Quote") {
                        triggerStaffQuoteGeneration();
                      } else if (chip === "Upload Reference Design Artwork") {
                        fileInputRef.current?.click();
                      } else {
                        setInputText(`Regarding my ${projectCategory} project: ${chip}`);
                      }
                    }}
                    className="text-[9px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-all whitespace-nowrap cursor-pointer"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Input Box */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*,.pdf,.psd,.ai,.zip"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition-all cursor-pointer shrink-0"
                title="Attach Reference File or Artwork"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Discuss specifications for ${projectCategory}...`}
                className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />

              <button
                type="submit"
                disabled={!inputText.trim()}
                className="flex items-center justify-center h-9 w-9 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-all shadow-sm cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

          </div>

          {/* RIGHT: Project Specification & Quote Panel (Col 5/12) */}
          <div className={`sm:col-span-5 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col justify-between overflow-y-auto ${activeTab === "chat" ? "hidden sm:flex" : "flex"}`}>
            
            <div className="space-y-5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-[9px] font-mono font-bold text-blue-600 uppercase tracking-widest block">
                  AGREED SPECIFICATIONS SHEET
                </span>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="mt-1 w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-sm font-black text-slate-900 dark:text-white outline-none focus:border-blue-500"
                  placeholder="Enter Project Title"
                />
              </div>

              {/* Drafted Spec Form Controls */}
              <div className="space-y-3.5 text-xs">
                
                {/* Quantity */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Order Quantity / Units
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-bold text-slate-900 dark:text-white"
                  />
                </div>

                {/* Paper Stock */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Material / Paper Stock
                  </label>
                  <select
                    value={paperStock}
                    onChange={(e) => setPaperStock(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="300gsm Velvet Card">300gsm Velvet Premium Card</option>
                    <option value="800gsm Duplex Board">800gsm Luxury Duplex Board</option>
                    <option value="120gsm Bond Paper">120gsm Executive Bond Paper</option>
                    <option value="Vinyl Flex Banner">Vinyl Flex Weatherproof Banner</option>
                    <option value="Plastic PVC 30mil">30mil Heavy Duty PVC Plastic</option>
                  </select>
                </div>

                {/* Finishing Option */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Special Finishing & Coating
                  </label>
                  <select
                    value={finishing}
                    onChange={(e) => setFinishing(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="Gold Foil Stamping + Spot UV">Gold Foil Stamping + Spot UV</option>
                    <option value="Soft-Touch Velvet Lamination">Soft-Touch Velvet Lamination</option>
                    <option value="Spiral Coil Binding">Spiral Coil Spine Binding</option>
                    <option value="Hardcover Book Casing">Hardcover Book Casing</option>
                    <option value="Eyelets & Grommets">Brass Eyelets & Grommets</option>
                    <option value="None">None (Standard Cut)</option>
                  </select>
                </div>

                {/* Dimensions */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Dimensions / Trim Size
                  </label>
                  <input
                    type="text"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                {/* Target Lead Time */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Target Production Lead Time
                  </label>
                  <select
                    value={targetLeadTime}
                    onChange={(e) => setTargetLeadTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="Standard 3-5 Days">Standard 3-5 Business Days</option>
                    <option value="24-Hour Express Priority">24-Hour Express Priority (+20%)</option>
                    <option value="Same-Day Press Rush">Same-Day Press Rush (+35%)</option>
                  </select>
                </div>

              </div>

              {/* Uploaded Reference Files List */}
              {referenceFiles.length > 0 && (
                <div className="pt-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Attached Reference Files ({referenceFiles.length})
                  </label>
                  <div className="space-y-1.5">
                    {referenceFiles.map((rf) => (
                      <div key={rf.id} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="h-4 w-4 text-blue-500 shrink-0" />
                          <span className="font-bold truncate text-slate-800 dark:text-slate-200">{rf.name}</span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-mono">{rf.size}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Quote & Action Footer */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 space-y-3">
              {activeQuote ? (
                <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-3 shadow-md">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">Total Project Quote:</span>
                    <span className="text-base font-black text-emerald-400">${activeQuote.totalCost.toFixed(2)}</span>
                  </div>

                  {activeQuote.isPaid ? (
                    <div className="p-2 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-center">
                      <p className="text-[10px] font-bold text-emerald-300">
                        ✓ PAID & SPOOLED (Ticket #{activeQuote.jobTicketId})
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowPaymentModal(true)}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-2.5 text-xs font-bold transition-all shadow-md cursor-pointer"
                    >
                      <CreditCard className="h-4 w-4" />
                      <span>Accept & Pay Quote (${activeQuote.totalCost.toFixed(2)})</span>
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => triggerStaffQuoteGeneration()}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 py-3 text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-amber-400 dark:text-amber-600" />
                  <span>Generate Official Quote Now</span>
                </button>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* Payment Authorization Dialog */}
      {showPaymentModal && activeQuote && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[30px] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="font-sans text-sm font-black text-slate-900 dark:text-white">
                  Authorize Production Quote
                </h4>
                <p className="text-[10px] text-slate-400 font-medium">Quote ID: {activeQuote.quoteId}</p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Price Summary */}
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Project Category:</span>
                <span className="font-bold">{projectCategory}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Quantity / Units:</span>
                <span className="font-bold">{quantity} units</span>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between font-black text-slate-900 dark:text-white text-sm">
                <span>Amount Due:</span>
                <span className="text-blue-600 dark:text-blue-400">${activeQuote.totalCost.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Select Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "card", label: "💳 Card", desc: "Instant" },
                  { id: "bank", label: "🏦 Transfer", desc: "Bank POS" },
                  { id: "wallet", label: "🪙 Wallet", desc: "Balance" }
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as any)}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      paymentMethod === pm.id
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <p className="text-xs font-bold">{pm.label}</p>
                    <p className="text-[8px] opacity-80">{pm.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Confirm Payment CTA */}
            <button
              type="button"
              onClick={handleConfirmQuotePayment}
              disabled={isProcessingPayment}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white py-3.5 text-xs font-black uppercase tracking-wider transition-all shadow-lg cursor-pointer"
            >
              {isProcessingPayment ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Authorizing Production Run...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Confirm & Authorize (${activeQuote.totalCost.toFixed(2)})</span>
                </>
              )}
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
