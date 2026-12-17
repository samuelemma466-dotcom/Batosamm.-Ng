// BATO SAM. NG - High-End Master Production System Core
// Dynamic multi-environment configuration architecture.

export const BATO_SUPABASE_URL = "https://hmxipypodquyodgwngjt.supabase.co";
export const BATO_SUPABASE_KEY = "sb_publishable_zWeQHBetKMtBcy3ZMEY_Xg_w4jujMFG";

export interface BatoCorePayload {
  supabaseUrl: string;
  supabaseKey: string;
  geminiKey: string;
  initializedAt: string;
}

export function isValidHttpUrl(str: any): boolean {
  if (typeof str !== "string") return false;
  const trimmed = str.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_) {
    return false;
  }
}

// Retrieve config parameters reactively, prioritizing environment variables
export function getCoreConfig(): BatoCorePayload {
  const metaEnv = (typeof import.meta !== "undefined" && (import.meta as any).env) || {};

  const rawUrl = 
    metaEnv.VITE_SUPABASE_URL || 
    (typeof window !== "undefined" ? localStorage.getItem("bato_sam_supabase_url") : null);

  const supabaseUrl = isValidHttpUrl(rawUrl) ? rawUrl.trim() : BATO_SUPABASE_URL;

  const rawKey = 
    metaEnv.VITE_SUPABASE_ANON_KEY || 
    metaEnv.VITE_SUPABASE_KEY || 
    (typeof window !== "undefined" ? localStorage.getItem("bato_sam_supabase_key") : null);

  const supabaseKey = (rawKey && typeof rawKey === "string" && rawKey.trim()) ? rawKey.trim() : BATO_SUPABASE_KEY;

  const geminiKey = 
    metaEnv.GEMINI_API_KEY || 
    (typeof window !== "undefined" ? localStorage.getItem("bato_gemini_api_key") : null) || 
    "";

  return {
    supabaseUrl,
    supabaseKey,
    geminiKey,
    initializedAt: new Date().toISOString()
  };
}

export function initBatoCore() {
  if (typeof window === "undefined") return null;

  const config = getCoreConfig();
  if (config.geminiKey && !localStorage.getItem("bato_gemini_api_key")) {
    localStorage.setItem("bato_gemini_api_key", config.geminiKey);
    localStorage.setItem("bato_gemini_model", "gemini-1.5-flash");
  }
  return config;
}
