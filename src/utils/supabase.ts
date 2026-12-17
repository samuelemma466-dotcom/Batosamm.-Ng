import { createClient } from "@supabase/supabase-js";
import { JobItem, getStoredJobs, saveJob as saveJobLocal } from "./localStorage";
import { getCoreConfig, isValidHttpUrl } from "./coreConfig";

const metaEnv = (import.meta as any).env || {};

const config = getCoreConfig();
export const DEFAULT_URL = config.supabaseUrl;
export const DEFAULT_KEY = config.supabaseKey;

function createMockQueryBuilder() {
  const builder: any = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    upsert: () => builder,
    delete: () => builder,
    eq: () => builder,
    neq: () => builder,
    gt: () => builder,
    gte: () => builder,
    lt: () => builder,
    lte: () => builder,
    like: () => builder,
    ilike: () => builder,
    is: () => builder,
    in: () => builder,
    contains: () => builder,
    containedBy: () => builder,
    range: () => builder,
    order: () => builder,
    limit: () => builder,
    offset: () => builder,
    single: async () => ({ data: null, error: null }),
    maybeSingle: async () => ({ data: null, error: null }),
    then: (resolve: any) => resolve({ data: [], error: null })
  };
  return builder;
}

function createFallbackSupabaseClient() {
  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithOAuth: async () => ({ data: null, error: new Error("Supabase service unavailable.") }),
      signOut: async () => ({ error: null }),
      signInWithPassword: async () => ({ data: null, error: new Error("Supabase service unavailable.") }),
      signUp: async () => ({ data: null, error: new Error("Supabase service unavailable.") }),
    },
    from: () => createMockQueryBuilder(),
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error: new Error("Supabase service unavailable.") }),
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
      }),
    },
    channel: () => ({
      on: () => ({
        subscribe: () => {}
      })
    }),
    removeChannel: () => {}
  };
}

let supabaseClient: any;
if (isValidHttpUrl(DEFAULT_URL) && DEFAULT_KEY) {
  try {
    supabaseClient = createClient(DEFAULT_URL, DEFAULT_KEY);
    console.log("Supabase Client: Initialized connection cluster to", DEFAULT_URL);
  } catch (err) {
    console.warn("Supabase client init issue, operating in offline fail-safe mode:", err);
    supabaseClient = createFallbackSupabaseClient();
  }
} else {
  console.warn("Supabase URL or Key invalid, operating in offline fail-safe mode.");
  supabaseClient = createFallbackSupabaseClient();
}

export const supabase = supabaseClient;

export function refreshSupabaseClient() {
  const currentConfig = getCoreConfig();
  try {
    if (isValidHttpUrl(currentConfig.supabaseUrl) && currentConfig.supabaseKey) {
      supabaseClient = createClient(currentConfig.supabaseUrl, currentConfig.supabaseKey);
    }
  } catch (err) {
    console.warn("Could not re-initialize Supabase client:", err);
  }
  return supabaseClient;
}

// Automatically subscribe to key updates
if (typeof window !== "undefined") {
  window.addEventListener("bato_sam_keys_updated", () => {
    console.log("Supabase keys updated, refreshing client connection.");
    refreshSupabaseClient();
  });
}

// Helper to check if Supabase is reachable and operational
export async function testSupabaseConnection(): Promise<boolean> {
  try {
    const { error } = await supabase.from("orders").select("id").limit(1);
    if (error && error.code === "PGRST116") {
      // Table exists but is empty
      return true;
    }
    return !error;
  } catch (e) {
    return false;
  }
}

// Upload customer documents into a private, per-user Storage folder.
export async function uploadFileToSupabase(file: File): Promise<{ url: string | null; path: string | null; error: any }> {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) throw new Error("Sign in before uploading a document.");
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2, 10)}_${cleanFileName}`;
    const filePath = `${authData.user.id}/${fileName}`;
    const { error } = await supabase.storage.from("customer-files").upload(filePath, file, {
      cacheControl: "3600", upsert: false
    });
    if (error) return { url: null, path: null, error };
    const { data: signed, error: signedError } = await supabase.storage
      .from("customer-files").createSignedUrl(filePath, 60 * 60);
    if (signedError) return { url: null, path: filePath, error: signedError };
    return { url: signed.signedUrl, path: filePath, error: null };
  } catch (err: any) {
    console.error("Private customer upload failed:", err);
    return { url: null, path: null, error: err };
  }
}

// Persist an authenticated customer's order using the verified orders schema.
export async function createOrderInSupabase(job: JobItem): Promise<{ success: boolean; data: any; error: any }> {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) throw new Error("Your session has expired. Sign in again before submitting an order.");
    const customerName =
      (job as any).fullName ||
      (typeof window !== "undefined" ? JSON.parse(localStorage.getItem("bato_sam_current_user") || "null")?.fullName : null) ||
      "Bato Customer";
    const orderPayload = {
      owner_id: authData.user.id,
      order_ref: job.id,
      customer_name: customerName,
      job_type: job.type,
      file_url: (job as any).filePath || null,
      status: job.status || "Pending",
      amount: Number((job as any).amountNaira ?? job.totalCost ?? 0),
      currency: "NGN",
      payment_status: (job as any).paymentStatus || "awaiting_verification",
      payment_reference: (job as any).paymentRef || null,
      proof_path: (job as any).proofPath || null,
      details: job,
      updated_at: new Date().toISOString()
    };
    const { data, error } = await supabase.from("orders").insert(orderPayload).select().single();
    if (error) return { success: false, data: null, error };
    saveJobLocal(job);
    return { success: true, data, error: null };
  } catch (err: any) {
    console.error("Failed to persist order:", err);
    return { success: false, data: null, error: err };
  }
}

// Fetch only authorised orders; row-level security scopes customers to their own records.
export async function fetchOrdersFromSupabase(): Promise<JobItem[]> {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) return [];
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (error) {
      console.error("Could not fetch authorised orders from Supabase:", error);
      return [];
    }
    return (data || []).map((row: any) => {
      const details = row.details && typeof row.details === "object" ? row.details : {};
      return {
        ...details,
        id: row.order_ref || details.id || row.id,
        type: details.type || row.job_type,
        status: row.status || details.status || "Pending",
        timestamp: row.created_at || details.timestamp || new Date().toISOString(),
        totalCost: details.totalCost ?? row.amount ?? 0,
        filePath: row.file_url || details.filePath || null,
        paymentRef: row.payment_reference || details.paymentRef || null,
        proofPath: row.proof_path || details.proofPath || null
      } as JobItem;
    });
  } catch (err) {
    console.error("Error fetching authorised orders from Supabase:", err);
    return [];
  }
}

// Update status in Supabase
export async function updateOrderStatusInSupabase(id: string, status: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("order_ref", id);

    if (error) {
      console.warn("Could not update order status in Supabase:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Error updating status in Supabase:", err);
    return false;
  }
}

// Update only the signed-in user's permitted profile fields. Roles are server-managed.
export async function createUserInSupabase(userData: any): Promise<boolean> {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user || authData.user.id !== userData.id) {
      throw new Error("Profile update requires the matching authenticated Supabase user.");
    }
    const { error: userError } = await supabase.from("users").upsert({
      id: authData.user.id,
      full_name: userData.fullName || null,
      email: authData.user.email,
      phone: userData.phone && userData.phone !== "Google Auth" ? userData.phone : null,
      student_id: userData.studentId || null,
      invite_code: userData.inviteCode || null,
      referral_count: userData.referralCount || 0,
      avatar_url: userData.avatarUrl || null,
      is_google_user: Boolean(userData.isGoogleUser)
    }, { onConflict: "id" });
    if (userError) throw userError;

    const { error: profileError } = await supabase.from("profiles").update({
      full_name: userData.fullName || null,
      email: authData.user.email,
      phone: userData.phone && userData.phone !== "Google Auth" ? userData.phone : null,
      avatar_url: userData.avatarUrl || null,
      home_address: userData.address || null
    }).eq("id", authData.user.id);
    if (profileError) throw profileError;
    return true;
  } catch (err) {
    console.error("Authenticated profile update failed:", err);
    return false;
  }
}

// Fetch registered users from Supabase ('profiles' and 'users' tables)
export async function fetchUsersFromSupabase(): Promise<any[]> {
  try {
    const { getStoredUsers } = await import("./userSession");
    
    // 1. Query profiles table
    const { data: profiles } = await supabase
      .from("profiles")
      .select("*");

    // 2. Query users table
    const { data: users } = await supabase
      .from("users")
      .select("*");

    const userMap = new Map<string, any>();

    if (profiles && Array.isArray(profiles)) {
      profiles.forEach((p: any) => {
        const key = (p.email || p.id || "").toString().toLowerCase().trim();
        if (key) userMap.set(key, p);
      });
    }

    if (users && Array.isArray(users)) {
      users.forEach((u: any) => {
        const key = (u.email || u.id || "").toString().toLowerCase().trim();
        if (key) {
          const existing = userMap.get(key) || {};
          userMap.set(key, { ...existing, ...u });
        }
      });
    }

    if (userMap.size === 0) {
      return getStoredUsers();
    }

    const mappedUsers: any[] = Array.from(userMap.values()).map((u: any) => ({
      id: u.id || `BATO-CLI-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: u.full_name || u.fullName || u.email?.split("@")[0] || "Registered Client",
      email: u.email || "",
      phone: u.phone || "Google Auth",
      studentId: u.student_id || u.studentId,
      inviteCode: u.invite_code || u.inviteCode || `BATO-INV-${Math.floor(1000 + Math.random() * 9000)}`,
      referralCount: parseInt(u.referral_count || u.referralCount || "0") || 0,
      referredEmails: u.referred_emails || u.referredEmails || [],
      avatarUrl: u.avatar_url || u.avatarUrl || "",
      isGoogleUser: u.is_google_user || u.isGoogleUser || false,
      role: u.role || "client",
      idType: u.id_type || u.idType,
      idNumber: u.id_number || u.idNumber,
      address: u.address || "",
      bio: u.bio || ""
    }));

    // Merge local users so no unsynced local registration is lost
    const localUsers = getStoredUsers();
    localUsers.forEach(lu => {
      const luEmail = (lu.email || "").toLowerCase().trim();
      if (luEmail && !mappedUsers.some(mu => (mu.email || "").toLowerCase().trim() === luEmail)) {
        mappedUsers.push(lu);
      }
    });

    if (typeof window !== "undefined") {
      localStorage.setItem("bato_sam_registered_users", JSON.stringify(mappedUsers));
    }

    return mappedUsers;
  } catch (err) {
    console.error("Error fetching users from Supabase:", err);
    try {
      const { getStoredUsers } = await import("./userSession");
      return getStoredUsers();
    } catch (_) {
      return [];
    }
  }
}

// Save referrals to Supabase
export async function createReferralInSupabase(referralData: any): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("referrals")
      .insert([{
        referrer_id: referralData.referrerId,
        referred_name: referralData.referredName,
        referred_phone: referralData.referredPhone,
        reward_points: referralData.rewardPoints || 10,
        created_at: new Date().toISOString()
      }]);

    if (error) {
      console.warn("Could not save referral to Supabase 'referrals' table:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Error saving referral to Supabase:", err);
    return false;
  }
}

// Payment evidence is stored in private per-user storage.
export async function uploadProofToSupabase(file: File): Promise<{ url: string | null; path: string | null; error: any }> {
  return uploadFileToSupabase(file);
}

// Credit Referrer with 100 Points and Save in Supabase Master Ledger
export async function creditReferralPoints(referrerCodeOrId: string, referredName: string): Promise<boolean> {
  try {
    let referrerId = referrerCodeOrId;
    let currentPoints = 0;
    let currentCount = 0;

    // 1. Search for referrer in profiles table
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, referral_points, referral_count, full_name, email")
      .or(`id.eq.${referrerCodeOrId},invite_code.eq.${referrerCodeOrId}`);

    let referrerProfile = profiles && profiles[0];
    
    // If not found in profiles, search users table
    if (!referrerProfile) {
      const { data: users } = await supabase
        .from("users")
        .select("id, referral_count, full_name, email")
        .or(`id.eq.${referrerCodeOrId},invite_code.eq.${referrerCodeOrId}`);
      if (users && users[0]) {
        referrerProfile = users[0];
      }
    }

    if (referrerProfile) {
      referrerId = referrerProfile.id;
      currentPoints = parseInt(referrerProfile.referral_points || "0") || 0;
      currentCount = parseInt(referrerProfile.referral_count || "0") || 0;
    }

    const newPoints = currentPoints + 100;
    const newCount = currentCount + 1;

    // 2. Perform updates
    await supabase
      .from("profiles")
      .update({ referral_points: newPoints, referral_count: newCount })
      .eq("id", referrerId);

    await supabase
      .from("users")
      .update({ referral_count: newCount })
      .eq("id", referrerId);

    // Insert into referrals record ledger
    await supabase
      .from("referrals")
      .insert([{
        referrer_id: referrerId,
        referred_name: referredName,
        reward_points: 100,
        created_at: new Date().toISOString()
      }]);

    // Insert into a dedicated system_activities table for real-time live activity logs feed
    await supabase
      .from("system_activities")
      .insert([{
        type: "REFERRAL_CREDIT",
        description: `🎉 Referral: ${referredName} joined! 100 PTS credited to ${referrerProfile?.full_name || referrerId}.`,
        created_at: new Date().toISOString()
      }]).catch(() => {});

    // 3. Update localStorage lists so local state is instantly updated
    if (typeof window !== "undefined") {
      const storedUsersRaw = localStorage.getItem("bato_sam_registered_users");
      if (storedUsersRaw) {
        try {
          const parsed = JSON.parse(storedUsersRaw);
          const updated = parsed.map((u: any) => {
            if (u.id === referrerId || u.inviteCode === referrerCodeOrId) {
              return {
                ...u,
                referralCount: (u.referralCount || 0) + 1,
                referredEmails: [...(u.referredEmails || []), referredName]
              };
            }
            return u;
          });
          localStorage.setItem("bato_sam_registered_users", JSON.stringify(updated));
          
          // Also update current user profile state if they are the referrer themselves
          const cur = JSON.parse(localStorage.getItem("bato_sam_current_user") || "null");
          if (cur && (cur.id === referrerId || cur.inviteCode === referrerCodeOrId)) {
            const updatedCur = {
              ...cur,
              referralCount: (cur.referralCount || 0) + 1,
              referredEmails: [...(cur.referredEmails || []), referredName]
            };
            localStorage.setItem("bato_sam_current_user", JSON.stringify(updatedCur));
            window.dispatchEvent(new Event("bato_user_session_changed"));
          }
        } catch (e) {
          console.error("Failed to sync points locally:", e);
        }
      }
    }

    return true;
  } catch (err) {
    console.error("Failed to credit referral points in Supabase:", err);
    return false;
  }
}

// Send Admin Alert using EmailJS REST API
export async function sendAdminAlert(message: string): Promise<boolean> {
  try {
    const serviceId = localStorage.getItem("bato_sam_emailjs_service_id") || "service_bato_sam";
    const templateId = localStorage.getItem("bato_sam_emailjs_template_id") || "template_bato_sam";
    const userId = localStorage.getItem("bato_sam_emailjs_user_id") || "user_bato_sam_public_key";

    const payload = {
      service_id: serviceId,
      template_id: templateId,
      user_id: userId,
      template_params: {
        to_name: "Bato Sam Admin",
        to_phone: "2349043017213",
        message: message,
        timestamp: new Date().toLocaleDateString()
      }
    };

    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      console.log("Admin EmailJS alert dispatched successfully.");
      return true;
    } else {
      const text = await res.text();
      console.warn("EmailJS alert returned non-ok status:", text);
      return false;
    }
  } catch (err) {
    console.error("Failed to send Admin EmailJS alert:", err);
    return false;
  }
}

export interface WalletTransaction {
  id: string;
  transaction_type: "deposit" | "print_debit" | "refund" | "adjustment";
  direction: "credit" | "debit";
  amount: number;
  currency: string;
  reference: string;
  description: string;
  created_at: string;
}

export interface DepositRequest {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  payment_reference: string;
  proof_path: string | null;
  status: "pending" | "approved" | "rejected";
  review_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export async function getWalletBalance(): Promise<{ balance: number; error: any }> {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return { balance: 0, error: authError || new Error("Sign in required.") };
  const { data, error } = await supabase.rpc("get_my_wallet_balance");
  return { balance: error ? 0 : Number(data || 0), error };
}

export async function createDepositRequest(input: {
  amount: number; paymentMethod: string; paymentReference: string; proofPath?: string | null;
}): Promise<{ data: DepositRequest | null; error: any }> {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return { data: null, error: authError || new Error("Sign in required.") };
  if (!Number.isFinite(input.amount) || input.amount <= 0) return { data: null, error: new Error("Enter a valid deposit amount.") };
  const { data, error } = await supabase.from("deposit_requests").insert({
    user_id: authData.user.id, amount: Number(input.amount.toFixed(2)), currency: "NGN",
    payment_method: input.paymentMethod, payment_reference: input.paymentReference.trim(),
    proof_path: input.proofPath || null, status: "pending"
  }).select("*").single();
  return { data: data as DepositRequest | null, error };
}

export async function fetchMyDepositRequests(): Promise<DepositRequest[]> {
  const { data, error } = await supabase.from("deposit_requests").select("*").order("created_at", { ascending: false });
  if (error) { console.error("Could not load deposit requests:", error); return []; }
  return (data || []) as DepositRequest[];
}

export async function fetchMyWalletTransactions(): Promise<WalletTransaction[]> {
  const { data, error } = await supabase.from("wallet_transactions")
    .select("id,transaction_type,direction,amount,currency,reference,description,created_at")
    .order("created_at", { ascending: false }).limit(50);
  if (error) { console.error("Could not load wallet transactions:", error); return []; }
  return (data || []) as WalletTransaction[];
}

export async function fetchDepositRequestsForStaff(): Promise<DepositRequest[]> {
  const { data, error } = await supabase.from("deposit_requests").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as DepositRequest[];
}

export async function getPrivateFileLink(path: string): Promise<{ url: string | null; error: any }> {
  const { data, error } = await supabase.storage.from("customer-files").createSignedUrl(path, 5 * 60);
  return { url: data?.signedUrl || null, error };
}

export async function reviewDepositRequest(id: string, approved: boolean, note = ""): Promise<{ data: DepositRequest | null; error: any }> {
  const { data, error } = await supabase.rpc("review_deposit", {
    p_request_id: id, p_approved: approved, p_note: note.slice(0, 1000)
  });
  return { data: data as DepositRequest | null, error };
}

export async function placePrintOrderWithWallet(input: {
  orderRef: string; customerName: string; filePath?: string | null; amountNaira: number; details: Record<string, any>;
}): Promise<{ orderId: string | null; balance: number | null; error: any }> {
  const { data, error } = await supabase.rpc("place_print_order", {
    p_order_ref: input.orderRef, p_customer_name: input.customerName,
    p_file_path: input.filePath || null, p_amount: input.amountNaira, p_details: input.details
  });
  if (error) return { orderId: null, balance: null, error };
  const row = Array.isArray(data) ? data[0] : data;
  return { orderId: row?.order_id || null, balance: row?.new_balance == null ? null : Number(row.new_balance), error: null };
}


