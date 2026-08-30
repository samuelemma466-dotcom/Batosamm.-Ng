// BATO SAM. NG - High-End Master Production System Core
// Dynamic multi-environment configuration architecture.

export const BATO_SUPABASE_URL = "https://hmxipypodquyodgwngjt.supabase.co";
export const BATO_SUPABASE_KEY = "sb_publishable_zWeQHBetKMtBcy3ZMEY_Xg_w4jujMFG";

export const BATO_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCoJYXzyyE6lTWS3gy1nvZPjsXo9Y87ipI",
  authDomain: "batosamdg.firebaseapp.com",
  projectId: "batosamdg",
  storageBucket: "batosamdg.firebasestorage.app",
  messagingSenderId: "12640642475",
  appId: "1:12640642475:web:92bc56c23543df3ad21eee",
  measurementId: "G-SWY0V4WXVC"
};

// Default high-performance Gemini credentials
export const BATO_GEMINI_KEY = "AIzaSyCoJYXzyyE6lTWS3gy1nvZPjsXo9Y87ipI";

export interface BatoCorePayload {
  supabaseUrl: string;
  supabaseKey: string;
  firebaseConfig: typeof BATO_FIREBASE_CONFIG;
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

  const firebaseConfig = {
    apiKey: metaEnv.VITE_FIREBASE_API_KEY || BATO_FIREBASE_CONFIG.apiKey,
    authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || BATO_FIREBASE_CONFIG.authDomain,
    projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || BATO_FIREBASE_CONFIG.projectId,
    storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || BATO_FIREBASE_CONFIG.storageBucket,
    messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || BATO_FIREBASE_CONFIG.messagingSenderId,
    appId: metaEnv.VITE_FIREBASE_APP_ID || BATO_FIREBASE_CONFIG.appId,
    measurementId: metaEnv.VITE_FIREBASE_MEASUREMENT_ID || BATO_FIREBASE_CONFIG.measurementId
  };

  const geminiKey = 
    metaEnv.GEMINI_API_KEY || 
    (typeof window !== "undefined" ? localStorage.getItem("bato_gemini_api_key") : null) || 
    BATO_GEMINI_KEY;

  return {
    supabaseUrl,
    supabaseKey,
    firebaseConfig,
    geminiKey,
    initializedAt: new Date().toISOString()
  };
}

export function initBatoCore() {
  if (typeof window === "undefined") return null;

  const config = getCoreConfig();
  if (!localStorage.getItem("bato_gemini_api_key")) {
    localStorage.setItem("bato_gemini_api_key", config.geminiKey);
    localStorage.setItem("bato_gemini_model", "gemini-1.5-flash");
  }
  return config;
}
