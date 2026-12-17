import { supabase } from "../utils/supabase";
import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Trash2,
  Edit3,
  FileText,
  Upload,
  RefreshCw,
  Download,
  Sparkles,
  CheckCircle2,
  Shield,
  User,
  Zap,
  HelpCircle,
  Code,
  Layers,
  Check,
  AlertCircle
} from "lucide-react";
import {
  fetchKnowledgeBase,
  saveKnowledgeArticle,
  deleteKnowledgeArticle,
  ingestKnowledgeDocument,
  KnowledgeArticle,
  KnowledgeBaseResponse
} from "../utils/knowledgeBaseApi";

export default function KnowledgeBaseStudio() {
  const [kbData, setKbData] = useState<KnowledgeBaseResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"articles" | "ingest" | "sandbox">("articles");
  
  // Search and Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [audienceFilter, setAudienceFilter] = useState<string>("ALL");

  // Article Modal State
  const [editingArticle, setEditingArticle] = useState<Partial<KnowledgeArticle> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Document Ingestion State
  const [ingestTitle, setIngestTitle] = useState("");
  const [ingestCategory, setIngestCategory] = useState<KnowledgeArticle["category"]>("STAFF_SOPS");
  const [ingestAudience, setIngestAudience] = useState<KnowledgeArticle["audience"]>("staff");
  const [ingestRawText, setIngestRawText] = useState("");
  const [isIngesting, setIsIngesting] = useState(false);

  // Sandbox Test State
  const [sandboxMode, setSandboxMode] = useState<"client" | "staff">("client");
  const [sandboxQuery, setSandboxQuery] = useState("What are the fees for CAC Limited Liability Company?");
  const [sandboxResponse, setSandboxResponse] = useState("");
  const [isSandboxTesting, setIsSandboxTesting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchKnowledgeBase();
    setKbData(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenNewArticle = () => {
    setEditingArticle({
      id: "",
      title: "",
      category: "CLIENT_SERVICES",
      audience: "all",
      summary: "",
      content: "",
      tags: ["General"],
      author: "Staff Admin"
    });
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle?.title || !editingArticle?.content) {
      setStatusMessage({ type: "error", text: "Title and Content are required to save an article." });
      return;
    }

    setIsSaving(true);
    const result = await saveKnowledgeArticle(editingArticle);
    setIsSaving(false);

    if (result.success) {
      setStatusMessage({ type: "success", text: `Article '${editingArticle.title}' saved live into AI Knowledge Base!` });
      setEditingArticle(null);
      loadData();
    } else {
      setStatusMessage({ type: "error", text: result.error || "Failed to save article." });
    }
  };

  const handleDeleteArticle = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete knowledge article: "${title}"?`)) return;

    const res = await deleteKnowledgeArticle(id);
    if (res.success) {
      setStatusMessage({ type: "success", text: `Article deleted successfully.` });
      loadData();
    } else {
      setStatusMessage({ type: "error", text: res.error || "Failed to delete article." });
    }
  };

  const handleIngestDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestTitle || !ingestRawText) {
      setStatusMessage({ type: "error", text: "Please provide a Title and Raw Text / SOP content for ingestion." });
      return;
    }

    setIsIngesting(true);
    const res = await ingestKnowledgeDocument({
      title: ingestTitle,
      category: ingestCategory,
      audience: ingestAudience,
      rawContent: ingestRawText
    });
    setIsIngesting(false);

    if (res.success) {
      setStatusMessage({ type: "success", text: res.message || "Document ingested successfully!" });
      setIngestTitle("");
      setIngestRawText("");
      loadData();
      setActiveTab("articles");
    } else {
      setStatusMessage({ type: "error", text: res.message || "Ingestion failed." });
    }
  };

  const handleExportKnowledgeBase = async () => {
    try {
      const { data, error } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (error || !accessToken) {
        throw new Error("Please sign in with an authorized staff account.");
      }

      const response = await fetch("/api/knowledge-base/export", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) {
        throw new Error("The knowledge-base export was not authorized.");
      }

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "BATOSAM_Platform_Knowledge_Base.md";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);
    } catch (error: any) {
      setStatusMessage({ type: "error", text: error.message || "Export failed." });
    }
  };

  const handleRunSandboxTest = async () => {
    if (!sandboxQuery.trim()) return;
    setIsSandboxTesting(true);
    setSandboxResponse("");

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (sandboxMode === "staff") {
        const { data, error } = await supabase.auth.getSession();
        const accessToken = data.session?.access_token;
        if (error || !accessToken) {
          throw new Error("Please sign in with an authorized staff account to test staff mode.");
        }
        headers.Authorization = `Bearer ${accessToken}`;
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages: [{ sender: "user", text: sandboxQuery }],
          mode: sandboxMode
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSandboxResponse(data.text || "No response text received.");
      } else {
        setSandboxResponse("Error: Failed to reach AI endpoint.");
      }
    } catch (err: any) {
      setSandboxResponse(`Execution Exception: ${err.message}`);
    } finally {
      setIsSandboxTesting(false);
    }
  };

  const filteredArticles = (kbData?.articles || []).filter((art) => {
    if (categoryFilter !== "ALL" && art.category !== categoryFilter) return false;
    if (audienceFilter !== "ALL" && art.audience !== audienceFilter && art.audience !== "all") return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        art.title.toLowerCase().includes(q) ||
        art.content.toLowerCase().includes(q) ||
        art.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner & Knowledge Overview Stats */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-800 to-black text-white rounded-3xl p-6 shadow-xl border border-zinc-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-700/80 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold uppercase tracking-widest border border-emerald-500/30">
              <Zap className="h-3.5 w-3.5 text-emerald-400" />
              <span>Real-Time Knowledge Ingestion Active</span>
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
              <BookOpen className="h-6 w-6 text-white" />
              AI Knowledge Base & Real-Time Engine
            </h2>
            <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed">
              Centralized platform knowledge repository for BATOSAM.NG. Ingest staff SOPs, client service guides, technical specs, and operational procedures directly into the live Gemini AI Concierge.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportKnowledgeBase}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white transition-all border border-zinc-600 cursor-pointer"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              <span>Export Documentation</span>
            </button>
            <button
              onClick={handleOpenNewArticle}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-xs font-black text-black transition-all shadow-md cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Knowledge Article</span>
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white/10 rounded-2xl p-4 border border-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Active Articles</span>
            <div className="text-2xl font-black mt-1 text-white">{kbData?.stats.total || 0}</div>
            <span className="text-[9px] text-emerald-400 mt-1 inline-block">● Synced with AI Engine</span>
          </div>

          <div className="bg-white/10 rounded-2xl p-4 border border-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Client Coverage</span>
            <div className="text-2xl font-black mt-1 text-emerald-400">{kbData?.stats.clientCount || 0} Articles</div>
            <span className="text-[9px] text-zinc-300 mt-1 inline-block">Public Services & Pricing</span>
          </div>

          <div className="bg-white/10 rounded-2xl p-4 border border-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Staff / Tech Coverage</span>
            <div className="text-2xl font-black mt-1 text-purple-400">{kbData?.stats.staffCount || 0} SOPs</div>
            <span className="text-[9px] text-zinc-300 mt-1 inline-block">Technical Specs & Playbooks</span>
          </div>

          <div className="bg-white/10 rounded-2xl p-4 border border-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Real-time Ingestion</span>
            <div className="text-sm font-bold text-emerald-400 mt-2 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Zero-Latency Sync
            </div>
            <span className="text-[9px] text-zinc-400 mt-1 block">Instant prompt reflection</span>
          </div>
        </div>
      </div>

      {/* Alert Status Banner */}
      {statusMessage && (
        <div className={`p-4 rounded-2xl flex items-center justify-between text-xs font-bold ${
          statusMessage.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-red-50 text-red-800 border border-red-200"
        }`}>
          <div className="flex items-center gap-2">
            {statusMessage.type === "success" ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-red-600" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs text-zinc-500 hover:text-black cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Inner Studio Navigation Tabs */}
      <div className="flex border-b border-zinc-200 gap-2 pb-1">
        <button
          onClick={() => setActiveTab("articles")}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "articles" ? "bg-black text-white shadow-md" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Knowledge Articles ({filteredArticles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("ingest")}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "ingest" ? "bg-purple-900 text-white shadow-md" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          <Upload className="h-4 w-4 text-purple-300" />
          <span>Real-Time Document Ingestion</span>
        </button>

        <button
          onClick={() => setActiveTab("sandbox")}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "sandbox" ? "bg-black text-white shadow-md" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
          }`}
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>Live AI Test Sandbox</span>
        </button>
      </div>

      {/* TAB 1: ARTICLES LIBRARY */}
      {activeTab === "articles" && (
        <div className="space-y-6">
          {/* Controls Bar: Search & Category Filter */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search articles by title, content, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                <option value="CLIENT_SERVICES">Client Services</option>
                <option value="CAC_PROCEDURES">CAC Procedures</option>
                <option value="ACADEMY_CURRICULUM">Academy Curriculum</option>
                <option value="PRINT_SPECIFICATIONS">Print Specifications</option>
                <option value="STAFF_SOPS">Staff SOPs</option>
                <option value="SYSTEM_ARCHITECTURE">System Architecture</option>
                <option value="TROUBLESHOOTING">Troubleshooting Playbooks</option>
              </select>

              <select
                value={audienceFilter}
                onChange={(e) => setAudienceFilter(e.target.value)}
                className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:outline-none"
              >
                <option value="ALL">All Audiences</option>
                <option value="client">Client Only</option>
                <option value="staff">Staff Only</option>
              </select>

              <button
                onClick={loadData}
                className="p-2 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-100 transition-colors text-zinc-700 cursor-pointer"
                title="Refresh Knowledge Base"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Articles Grid */}
          {loading ? (
            <div className="py-12 text-center text-xs font-bold text-zinc-500">
              Loading knowledge base memory store...
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="py-12 text-center space-y-3 bg-zinc-50 rounded-2xl border border-zinc-200">
              <FileText className="h-8 w-8 text-zinc-400 mx-auto" />
              <p className="text-xs font-bold text-zinc-600">No knowledge articles match your current search criteria.</p>
              <button
                onClick={handleOpenNewArticle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black text-white text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create New Article</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredArticles.map((art) => (
                <div
                  key={art.id}
                  className="bg-white rounded-2xl p-5 border border-zinc-200 hover:border-zinc-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                        art.audience === "staff"
                          ? "bg-purple-100 text-purple-700 border border-purple-200"
                          : art.audience === "client"
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                          : "bg-blue-100 text-blue-700 border border-blue-200"
                      }`}>
                        {art.audience === "staff" ? "Staff SOP" : art.audience === "client" ? "Client KB" : "Public & Staff"}
                      </span>

                      <span className="text-[10px] text-zinc-400 font-mono">
                        ID: {art.id}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-zinc-900 leading-snug">{art.title}</h3>
                    <p className="text-xs text-zinc-500 line-clamp-2">{art.summary || art.content}</p>

                    {/* Content preview snippet */}
                    <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100 font-mono text-[10px] text-zinc-700 max-h-24 overflow-y-auto whitespace-pre-line">
                      {art.content}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {art.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="text-[9px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md font-semibold">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingArticle(art)}
                        className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors cursor-pointer"
                        title="Edit Article"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteArticle(art.id, art.title)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                        title="Delete Article"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DOCUMENT INGESTION */}
      {activeTab === "ingest" && (
        <div className="bg-white rounded-2xl p-6 border border-zinc-200 space-y-6">
          <div className="border-b border-zinc-200 pb-4 space-y-1">
            <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <Upload className="h-5 w-5 text-purple-600" />
              Real-Time Document & SOP Ingestion Studio
            </h3>
            <p className="text-xs text-zinc-500">
              Paste raw markdown documents, operational manuals, or technical specifications. The ingestion engine automatically segments and registers knowledge sections into the live Gemini AI memory layer.
            </p>
          </div>

          <form onSubmit={handleIngestDocument} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bato Sam Printing Quality Checklist 2026"
                  value={ingestTitle}
                  onChange={(e) => setIngestTitle(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Categorization</label>
                <select
                  value={ingestCategory}
                  onChange={(e) => setIngestCategory(e.target.value as any)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                >
                  <option value="STAFF_SOPS">Staff Operational SOPs</option>
                  <option value="SYSTEM_ARCHITECTURE">System & Technical Docs</option>
                  <option value="TROUBLESHOOTING">Troubleshooting Playbooks</option>
                  <option value="CLIENT_SERVICES">Client Service Offerings</option>
                  <option value="CAC_PROCEDURES">CAC Registration Guidelines</option>
                  <option value="ACADEMY_CURRICULUM">Academy Curriculum</option>
                  <option value="PRINT_SPECIFICATIONS">Print Specifications</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Target Audience</label>
                <select
                  value={ingestAudience}
                  onChange={(e) => setIngestAudience(e.target.value as any)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                >
                  <option value="staff">Staff Only (Internal SOPs & Tech)</option>
                  <option value="client">Client Only (Public Guidance)</option>
                  <option value="all">All Audiences (Universal)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                Raw Content / Markdown SOP Text
              </label>
              <textarea
                rows={10}
                required
                placeholder={`# OPERATIONAL PROCEDURE\n\n1. Step One: Check payment receipt in Admin Dashboard.\n2. Step Two: Assign job to fulfillment staff.\n3. Step Three: Execute customer notification.`}
                value={ingestRawText}
                onChange={(e) => setIngestRawText(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={isIngesting}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-900 hover:bg-purple-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                <Zap className="h-4 w-4 text-amber-300" />
                <span>{isIngesting ? "Ingesting Knowledge Sections..." : "Ingest into Live AI Engine"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: LIVE AI TEST SANDBOX */}
      {activeTab === "sandbox" && (
        <div className="bg-white rounded-2xl p-6 border border-zinc-200 space-y-6">
          <div className="border-b border-zinc-200 pb-4 space-y-1">
            <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Live Knowledge Base AI Verification Sandbox
            </h3>
            <p className="text-xs text-zinc-500">
              Submit test queries to verify how the Gemini model utilizes the ingested platform knowledge base in both Client Mode and Staff Mode.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-2">Select Evaluation Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSandboxMode("client")}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      sandboxMode === "client" ? "bg-emerald-950 text-white border-emerald-950" : "bg-zinc-50 text-zinc-600 border-zinc-200"
                    }`}
                  >
                    <User className="h-4 w-4 text-emerald-400" />
                    <span>Client Mode</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSandboxMode("staff")}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      sandboxMode === "staff" ? "bg-purple-950 text-white border-purple-950" : "bg-zinc-50 text-zinc-600 border-zinc-200"
                    }`}
                  >
                    <Shield className="h-4 w-4 text-purple-400" />
                    <span>Staff / Tech Ops Mode</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Test Prompt / User Question</label>
                <textarea
                  rows={4}
                  value={sandboxQuery}
                  onChange={(e) => setSandboxQuery(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <button
                type="button"
                onClick={handleRunSandboxTest}
                disabled={isSandboxTesting || !sandboxQuery.trim()}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-black text-white text-xs font-bold hover:bg-zinc-800 transition-all cursor-pointer disabled:opacity-50"
              >
                <Zap className="h-4 w-4 text-emerald-400" />
                <span>{isSandboxTesting ? "Synthesizing AI Response..." : "Execute Test Query"}</span>
              </button>
            </div>

            <div className="bg-zinc-900 text-zinc-100 rounded-2xl p-5 border border-zinc-800 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
                  <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Code className="h-3.5 w-3.5 text-emerald-400" />
                    Live Output Stream
                  </span>

                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                    sandboxMode === "staff" ? "bg-purple-900 text-purple-300" : "bg-emerald-900 text-emerald-300"
                  }`}>
                    {sandboxMode === "staff" ? "STAFF SOP PROMPT" : "CLIENT PUBLIC PROMPT"}
                  </span>
                </div>

                {isSandboxTesting ? (
                  <div className="py-8 text-center space-y-2 text-zinc-400 text-xs">
                    <Sparkles className="h-6 w-6 animate-pulse mx-auto text-amber-400" />
                    <p>Generating response from ingested knowledge base...</p>
                  </div>
                ) : sandboxResponse ? (
                  <div className="text-xs leading-relaxed font-sans whitespace-pre-line text-zinc-200">
                    {sandboxResponse}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 italic py-8 text-center">
                    Enter a question and click "Execute Test Query" to view the response generated using the live knowledge base.
                  </p>
                )}
              </div>

              <div className="text-[9px] font-mono text-zinc-500 border-t border-zinc-800 pt-3">
                Engine: Gemini 2.5 Flash • Context: BATOSAM.NG Ingested KB
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT ARTICLE MODAL */}
      {editingArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h3 className="text-base font-bold text-zinc-900">
                {editingArticle.id ? "Edit Knowledge Article" : "Create New Knowledge Article"}
              </h3>
              <button
                onClick={() => setEditingArticle(null)}
                className="text-zinc-400 hover:text-black font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  value={editingArticle.title || ""}
                  onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 font-bold focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Category</label>
                  <select
                    value={editingArticle.category || "CLIENT_SERVICES"}
                    onChange={(e) => setEditingArticle({ ...editingArticle, category: e.target.value as any })}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="CLIENT_SERVICES">Client Services</option>
                    <option value="CAC_PROCEDURES">CAC Procedures</option>
                    <option value="ACADEMY_CURRICULUM">Academy Curriculum</option>
                    <option value="PRINT_SPECIFICATIONS">Print Specifications</option>
                    <option value="STAFF_SOPS">Staff Operational SOPs</option>
                    <option value="SYSTEM_ARCHITECTURE">System Architecture</option>
                    <option value="TROUBLESHOOTING">Troubleshooting Playbooks</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">Target Audience</label>
                  <select
                    value={editingArticle.audience || "all"}
                    onChange={(e) => setEditingArticle({ ...editingArticle, audience: e.target.value as any })}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="all">All Audiences (Public & Staff)</option>
                    <option value="client">Client Only (Public Guidance)</option>
                    <option value="staff">Staff Only (Internal SOPs & Specs)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Short Summary</label>
                <input
                  type="text"
                  value={editingArticle.summary || ""}
                  onChange={(e) => setEditingArticle({ ...editingArticle, summary: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">Article Content</label>
                <textarea
                  rows={8}
                  required
                  value={editingArticle.content || ""}
                  onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? "Saving Live..." : "Save to Knowledge Base"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
