import { supabase } from "./supabase";
import { fetchWithRetry } from "./network";

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: 
    | "CLIENT_SERVICES" 
    | "CAC_PROCEDURES" 
    | "ACADEMY_CURRICULUM" 
    | "PRINT_SPECIFICATIONS" 
    | "STAFF_SOPS" 
    | "SYSTEM_ARCHITECTURE" 
    | "TROUBLESHOOTING" 
    | "LEGAL_COMPLIANCE";
  audience: "client" | "staff" | "all";
  summary: string;
  content: string;
  tags: string[];
  lastUpdated: string;
  author: string;
}

export interface KnowledgeBaseResponse {
  articles: KnowledgeArticle[];
  stats: {
    total: number;
    clientCount: number;
    staffCount: number;
    allCount: number;
    lastSynced: string;
  };
}

async function getStaffAuthorizationHeaders(): Promise<Record<string, string>> {
  const { data, error } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (error || !accessToken) {
    throw new Error("Please sign in with an authorized staff account.");
  }
  return { Authorization: `Bearer ${accessToken}` };
}

export async function fetchKnowledgeBase(): Promise<KnowledgeBaseResponse> {
  try {
    const headers = await getStaffAuthorizationHeaders();
    const res = await fetchWithRetry("/api/knowledge-base", { headers }, { maxRetries: 3, initialDelayMs: 400 });
    if (!res.ok) throw new Error("Failed to fetch knowledge base.");
    return await res.json();
  } catch (err) {
    console.warn("[KB API] Fetch error, returning client fallback:", err);
    return getFallbackKnowledgeBase();
  }
}

export async function saveKnowledgeArticle(article: Partial<KnowledgeArticle>): Promise<{ success: boolean; article?: KnowledgeArticle; error?: string }> {
  try {
    const authorization = await getStaffAuthorizationHeaders();
    const res = await fetchWithRetry(
      "/api/knowledge-base/article",
      {
        method: "POST",
        headers: { ...authorization, "Content-Type": "application/json" },
        body: JSON.stringify(article),
      },
      { maxRetries: 3, initialDelayMs: 500 }
    );
    return await res.json();
  } catch (err: any) {
    console.error("[KB API] Save error:", err);
    return { success: false, error: err.message || "Failed to save article." };
  }
}

export async function deleteKnowledgeArticle(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const authorization = await getStaffAuthorizationHeaders();
    const res = await fetchWithRetry(
      `/api/knowledge-base/article/${id}`,
      {
        method: "DELETE",
        headers: authorization,
      },
      { maxRetries: 2, initialDelayMs: 500 }
    );
    return await res.json();
  } catch (err: any) {
    console.error("[KB API] Delete error:", err);
    return { success: false, error: err.message || "Failed to delete article." };
  }
}

export async function ingestKnowledgeDocument(payload: {
  title: string;
  category: KnowledgeArticle["category"];
  audience: KnowledgeArticle["audience"];
  rawContent: string;
}): Promise<{ success: boolean; ingestedCount?: number; message?: string }> {
  try {
    const authorization = await getStaffAuthorizationHeaders();
    const res = await fetchWithRetry(
      "/api/knowledge-base/ingest",
      {
        method: "POST",
        headers: { ...authorization, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      { maxRetries: 3, initialDelayMs: 600 }
    );
    return await res.json();
  } catch (err: any) {
    console.error("[KB API] Ingestion error:", err);
    return { success: false, message: err.message || "Ingestion failed." };
  }
}

export async function triggerSupabaseSync(): Promise<{ success: boolean; count?: number; message?: string; syncState?: any }> {
  try {
    const authorization = await getStaffAuthorizationHeaders();
    const res = await fetchWithRetry(
      "/api/knowledge-base/sync",
      { method: "POST", headers: authorization },
      { maxRetries: 2, initialDelayMs: 500 }
    );
    return await res.json();
  } catch (err: any) {
    console.error("[KB API] Supabase Sync trigger error:", err);
    return { success: false, message: err.message || "Failed to trigger Supabase sync." };
  }
}

export async function getSupabaseSyncStatus(): Promise<{ success: boolean; syncState?: any; articlesCount?: number }> {
  try {
    const authorization = await getStaffAuthorizationHeaders();
    const res = await fetchWithRetry("/api/knowledge-base/sync-status", { headers: authorization });
    return await res.json();
  } catch (err) {
    return { success: false };
  }
}

export function getFallbackKnowledgeBase(): KnowledgeBaseResponse {
  const articles: KnowledgeArticle[] = [
    {
      id: "kb-cac-01",
      title: "CAC Corporate Entity Registration Overview",
      category: "CAC_PROCEDURES",
      audience: "all",
      summary: "Complete breakdown of Business Name, LTD, and Incorporated Trustees registration.",
      content: `BATO SAM.NG CAC Registration Services:
- Business Name Registration: ₦25,000. Processing timeline: 2-3 working days.
- Limited Liability Company (LTD): ₦55,000. Processing timeline: 5-7 working days.
- NGO / Incorporated Trustees / Church / Association: ₦75,000. Timeline: 10-14 working days.
Requirements from Client:
1. Three (3) proposed business names in order of preference.
2. Valid NIN (National Identification Number) slip.
3. Clear passport photograph and scanned ID card (Voter's Card, Driver's License, or International Passport).
4. Full residential address, phone number, and official email.
5. Principal business activity description.`,
      tags: ["CAC", "Business Name", "LTD", "NGO", "Pricing"],
      lastUpdated: new Date().toISOString().split("T")[0],
      author: "CAC Operations Desk"
    },
    {
      id: "kb-academy-01",
      title: "Jovibe Code Tech Academy Curriculum & Tuition Policy",
      category: "ACADEMY_CURRICULUM",
      audience: "all",
      summary: "Tuition-free tech skills training policy and certificate details.",
      content: `Jovibe Code Tech Academy at BATO SAM:
- Tuition: 100% FREE sponsored training.
- 7 Core Skill Tracks:
  1. AI & Vibe Coding / Prompt Engineering
  2. Fullstack Web & App Development
  3. Graphics & UI/UX Design
  4. CBT Exam Prep & Computer Operations
  5. 3D Design & Rendering
  6. Mobile Application Engineering
  7. Basic Computing & Digital Literacy
- Certification Fee: ₦5,500 (Installment plan available: ₦2,750 deposit at enrollment, balance before final project).
- Maintenance Fee: ₦200 per practical lab session for power and high-speed fiber internet.
- Training Schedule: Morning Session (9:00 AM - 12:00 PM), Afternoon Session (2:00 PM - 5:00 PM).`,
      tags: ["Academy", "Jovibe Code", "Free Tuition", "Courses", "Certificates"],
      lastUpdated: new Date().toISOString().split("T")[0],
      author: "Academy Registrar"
    },
    {
      id: "kb-print-01",
      title: "DocuPrint Station & Typesetting Technical Specifications",
      category: "PRINT_SPECIFICATIONS",
      audience: "all",
      summary: "Print rates, paper formats, binding options, and document proofreading guidelines.",
      content: `DocuPrint Station Rates & Capabilities:
- Monochrome Printing: Base rate ₦0.08 equivalent USD (approx ₦80-₦120/page depending on paper weight).
- High-Speed Full Color Printing: ₦0.35 equivalent USD (approx ₦350-₦500/page).
- Hardcover Leather & Gold Foil Binding: ₦15,000 per volume (ideal for Academic Thesis, Legal Reports).
- Spiral Wire & Plastic Binding: ₦3,500 per copy.
- Protective Laminating: ₦1,000 per sheet.
- Typesetting & Project Formatting: APA 7th edition, Harvard, or MLA standard compliance with automatic Table of Contents and References formatting.`,
      tags: ["Printing", "Typesetting", "Binding", "Hardcover", "Prices"],
      lastUpdated: new Date().toISOString().split("T")[0],
      author: "Print Production Desk"
    },
    {
      id: "kb-sop-01",
      title: "Staff SOP 01: Order Onboarding & Payment Reconciliation",
      category: "STAFF_SOPS",
      audience: "staff",
      summary: "Internal step-by-step procedure for verifying payments and assigning fulfillment staff.",
      content: `STAFF OPERATIONAL PROCEDURE 01 - ORDER VERIFICATION & FULFILLMENT
1. Access Admin Dashboard -> Pipelines tab.
2. Cross-reference uploaded payment proof screenshot against Bato Sam bank account notifications.
3. If valid, click 'Approve Payment & Transition Status' -> set status to 'Processing' or 'In Review'.
4. Assign the job to the designated desk:
   - CAC Jobs -> Aminu Yusuf (CAC Desk)
   - Print & Typesetting -> Chidi Okafor (Fulfillment)
   - Academy Admissions -> Academy Registrar
5. Generate customer receipt PDF using 'Print Official Receipt' action and send link via WhatsApp CRM integration.`,
      tags: ["Staff SOP", "Payment Verification", "Order Onboarding", "Admin Workflow"],
      lastUpdated: new Date().toISOString().split("T")[0],
      author: "Head of Operations"
    },
    {
      id: "kb-tech-01",
      title: "System Architecture & API Endpoint Specifications",
      category: "SYSTEM_ARCHITECTURE",
      audience: "staff",
      summary: "Technical architecture of the Express server, Vite React frontend, and Gemini API layer.",
      content: `TECHNICAL SYSTEM ARCHITECTURE DOCUMENTATION:
- Platform Runtime: Node.js Express Server + Vite React 18 TypeScript frontend.
- Network Ingress: Host 0.0.0.0, Port 3000 (Hardcoded Cloud Run container proxy requirement).
- Core API Routes:
  - POST /api/chat: Real-time AI Concierge proxy with dynamic Knowledge Base prompt augmentation.
  - POST /api/cac/analyze-name: CAC AI Business Name feasibility and compliance evaluator.
  - POST /api/cac/brand-generator: Automated Brand Kit generator (names, slogan, palette).
  - POST /api/ocr: High-precision document scan transcription.
  - POST /api/pdf-to-word: Document structure converter.
  - GET / POST / DELETE /api/knowledge-base: Real-time Knowledge Base management and doc ingestion.
- Fallback System: All AI endpoints feature graceful local heuristics fallback if external API keys encounter rate limits or connection interruptions.`,
      tags: ["Technical", "System Architecture", "APIs", "Express", "Vite", "Gemini"],
      lastUpdated: new Date().toISOString().split("T")[0],
      author: "Lead Systems Architect"
    },
    {
      id: "kb-trouble-01",
      title: "Staff Troubleshooting Playbook & Incident Response",
      category: "TROUBLESHOOTING",
      audience: "staff",
      summary: "Troubleshooting steps for API key errors, printer queue halts, and notification delivery failures.",
      content: `STAFF TROUBLESHOOTING PLAYBOOK:
Issue 1: Customer reports AI Assistant is unresponsive.
- Action: The platform automatically executes server-side fallback. In Admin Dashboard -> Settings tab, click 'Test AI Connection'. Verify if Gemini Key is active or save a custom key.

Issue 2: Print queue or typesetting job appears stuck in 'Pending'.
- Action: In Admin Dashboard -> Filter by 'PRINT_ORDER', open job details, update status to 'Processing', and enter staff work notes.

Issue 3: Real-time broadcast notification not received by client.
- Action: Click 'Send WhatsApp Alert' directly on the job row to open pre-filled CRM message link.`,
      tags: ["Troubleshooting", "Incident Response", "Staff Playbook", "Fixes"],
      lastUpdated: new Date().toISOString().split("T")[0],
      author: "Technical Support Operations"
    }
  ];

  return {
    articles,
    stats: {
      total: articles.length,
      clientCount: articles.filter(a => a.audience === "client" || a.audience === "all").length,
      staffCount: articles.filter(a => a.audience === "staff" || a.audience === "all").length,
      allCount: articles.filter(a => a.audience === "all").length,
      lastSynced: new Date().toISOString()
    }
  };
}
