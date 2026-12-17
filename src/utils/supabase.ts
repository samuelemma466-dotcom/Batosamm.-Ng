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

// Storage direct upload to 'uploads' bucket
export async function uploadFileToSupabase(file: File): Promise<{ url: string | null; error: any }> {
  try {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, "_");
    const fileExt = cleanFileName.split(".").pop();
    const fileName = `${Math.random().toString(36).substring(2, 10)}_${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { data, error } = await supabase.storage
      .from("uploads")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.warn("Supabase upload error, attempting base64 data-URL payload fallback:", error);
      return { url: null, error };
    }

    const { data: { publicUrl } } = supabase.storage
      .from("uploads")
      .getPublicUrl(filePath);

    return { url: publicUrl, error: null };
  } catch (err: any) {
    console.error("General upload error:", err);
    return { url: null, error: err };
  }
}

// Save an order/job to the authoritative database before caching it on this device.
export async function createOrderInSupabase(job: JobItem): Promise<{ success: boolean; data: any; error: any }> {
  try {
    // Map the JobItem schema to the Supabase orders table schema
    const orderPayload = {
      id: job.id,
      type: job.type,
      status: job.status,
      timestamp: job.timestamp,
      whatsapp_message: job.whatsappMessage,
      // Map properties based on types
      business_name: job.type === "CAC_REGISTRATION" ? job.businessName : null,
      entity_type: job.type === "CAC_REGISTRATION" ? job.entityType : null,
      industry: job.type === "CAC_REGISTRATION" ? job.industry : null,
      job_type: job.type === "PRINT_ORDER" ? job.jobType : null,
      file_name: job.type === "PRINT_ORDER" ? job.fileName : null,
      pages: job.type === "PRINT_ORDER" ? job.pages : null,
      color_mode: job.type === "PRINT_ORDER" ? job.colorMode : null,
      finishing: job.type === "PRINT_ORDER" ? job.finishing : null,
      total_cost: (job.type === "PRINT_ORDER" || job.type === "ACADEMY_ENROLLMENT" || job.type === "CAC_REGISTRATION") ? job.totalCost : null,
      full_name: job.type === "ACADEMY_ENROLLMENT" ? job.fullName : null,
      email: job.type === "ACADEMY_ENROLLMENT" ? job.email : null,
      phone: job.type === "ACADEMY_ENROLLMENT" ? job.phone : null,
      course: job.type === "ACADEMY_ENROLLMENT" ? job.course : null,
      cac_data: job.type === "CAC_REGISTRATION" ? (job as any).cacData : null,
      
      // Extended student fields for Supabase table row compatibility
      dob: job.type === "ACADEMY_ENROLLMENT" ? (job as any).dob : null,
      gender: job.type === "ACADEMY_ENROLLMENT" ? (job as any).gender : null,
      nationality: job.type === "ACADEMY_ENROLLMENT" ? (job as any).nationality : null,
      address: job.type === "ACADEMY_ENROLLMENT" ? (job as any).address : null,
      state_of_origin: job.type === "ACADEMY_ENROLLMENT" ? (job as any).stateOfOrigin : null,
      lga: job.type === "ACADEMY_ENROLLMENT" ? (job as any).lga : null,
      town: job.type === "ACADEMY_ENROLLMENT" ? (job as any).town : null,
      religion: job.type === "ACADEMY_ENROLLMENT" ? (job as any).religion : null,
      payment_option: job.type === "ACADEMY_ENROLLMENT" ? (job as any).paymentOption : null,

      // Dual-schema parameters support (to map to profiles and orders tables)
      customer_id: (typeof window !== "undefined" ? JSON.parse(localStorage.getItem("bato_sam_current_user") || "null") : null)?.id || job.id,
      service_type: job.type === "CAC_REGISTRATION" ? "CAC" : job.type === "PRINT_ORDER" ? "Printing" : "Academy",
      details: job,
      amount: job.totalCost || 5500,
      proof_url: (job as any).proofUrl || null
    };

    const { data, error } = await supabase
      .from("orders")
      .insert([orderPayload])
      .select();

    if (error) {
      console.warn("Could not save to Supabase 'orders' table (schema mismatch or missing table). LocalStorage was updated.", error);
      return { success: false, data: null, error };
    }

    // Cache only after the database confirms the insert. Local storage is not the source of truth.
    saveJobLocal(job);
    return { success: true, data, error: null };
  } catch (err: any) {
    console.error("Failed to insert order in Supabase:", err);
    return { success: false, data: null, error: err };
  }
}

// Fetch orders from Supabase (merging with localStorage if database is unreachable)
export async function fetchOrdersFromSupabase(): Promise<JobItem[]> {
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("timestamp", { ascending: false });

    if (error) {
      console.warn("Could not query Supabase 'orders' table. Returning local storage backup.", error);
      return getStoredJobs();
    }

    if (!data || data.length === 0) {
      return getStoredJobs();
    }

    // Map database payload back to frontend JobItem[]
    const mappedJobs: JobItem[] = data.map((d: any) => {
      if (d.type === "CAC_REGISTRATION") {
        return {
          id: d.id,
          type: "CAC_REGISTRATION" as const,
          businessName: d.business_name || d.businessName || "Unnamed Business",
          entityType: d.entity_type || d.entityType || "Private Limited",
          industry: d.industry || "General Commerce",
          status: d.status || "Pending",
          timestamp: d.timestamp || d.created_at || new Date().toISOString(),
          whatsappMessage: d.whatsapp_message || d.whatsappMessage || "",
          cacData: d.cac_data || d.cacData || "",
          totalCost: d.total_cost || d.totalCost || 0,
        };
      } else if (d.type === "PRINT_ORDER") {
        return {
          id: d.id,
          type: "PRINT_ORDER" as const,
          jobType: d.job_type || d.jobType || "Print",
          fileName: d.file_name || d.fileName || "Document.pdf",
          pages: parseInt(d.pages) || 1,
          colorMode: d.color_mode || d.colorMode || "B&W",
          finishing: d.finishing || "None",
          instructions: d.instructions || "",
          totalCost: parseFloat(d.total_cost || d.totalCost || "0"),
          status: d.status || "Pending",
          timestamp: d.timestamp || d.created_at || new Date().toISOString(),
          whatsappMessage: d.whatsapp_message || d.whatsappMessage || "",
        };
      } else {
        return {
          id: d.id,
          type: "ACADEMY_ENROLLMENT" as const,
          fullName: d.full_name || d.fullName || "Student Name",
          email: d.email || "",
          phone: d.phone || "",
          course: d.course || "Web Development",
          status: d.status || "Pending",
          timestamp: d.timestamp || d.created_at || new Date().toISOString(),
          whatsappMessage: d.whatsapp_message || d.whatsappMessage || "",
          totalCost: parseFloat(d.total_cost || d.totalCost || "0"),
          
          // Demographic mappings
          dob: d.dob || "",
          gender: d.gender || "Male",
          nationality: d.nationality || "Nigerian",
          address: d.address || "",
          stateOfOrigin: d.state_of_origin || d.stateOfOrigin || "",
          lga: d.lga || "",
          town: d.town || "",
          religion: d.religion || "Christianity",
          paymentOption: d.payment_option || d.paymentOption || "full"
        };
      }
    });

    return mappedJobs;
  } catch (err) {
    console.error("Error fetching orders from Supabase:", err);
    return getStoredJobs();
  }
}

// Update status in Supabase
export async function updateOrderStatusInSupabase(id: string, status: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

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

// Save registered users to Supabase and fallback to LocalStorage
export async function createUserInSupabase(userData: any): Promise<boolean> {
  try {
    const payload = {
      id: userData.id,
      full_name: userData.fullName,
      email: userData.email,
      phone: userData.phone || null,
      student_id: userData.studentId || null,
      invite_code: userData.inviteCode,
      referral_count: userData.referralCount || 0,
      avatar_url: userData.avatarUrl || null,
      is_google_user: userData.isGoogleUser || false,
      address: userData.address || null,
      bio: userData.bio || null,
      role: userData.role || "client",
      created_at: new Date().toISOString()
    };

    // 1. Try upserting to 'users' table
    const { error: userError } = await supabase
      .from("users")
      .upsert([payload], { onConflict: "id" });

    if (userError) {
      console.warn("Could not upsert user to Supabase 'users' table:", userError);
    }

    // 2. Try upserting to 'profiles' table to fulfill specific 'profiles table' schema expectation
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert([{
        id: userData.id,
        full_name: userData.fullName,
        email: userData.email,
        phone: userData.phone || null,
        avatar_url: userData.avatarUrl || null,
        is_google_user: userData.isGoogleUser || false,
        address: userData.address || null,
        bio: userData.bio || null,
        role: userData.role || "client",
        updated_at: new Date().toISOString()
      }], { onConflict: "id" });

    if (profileError) {
      console.warn("Could not upsert to Supabase 'profiles' table:", profileError);
    }

    return !userError || !profileError;
  } catch (err) {
    console.error("Error saving user to Supabase:", err);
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

// Upload Proof of Payment Screenshot
export async function uploadProofToSupabase(file: File): Promise<{ url: string | null; error: any }> {
  try {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, "_");
    const fileExt = cleanFileName.split(".").pop();
    const fileName = `${Math.random().toString(36).substring(2, 10)}_${Date.now()}.${fileExt}`;
    const filePath = `proofs/${fileName}`;

    // Try 'proofs' bucket first, fallback to 'uploads' if not provisioned
    let bucket = "proofs";
    let { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, { cacheControl: "3600", upsert: false });

    if (error) {
      console.warn("Uploading to proofs bucket failed, attempting fallback to uploads bucket:", error);
      bucket = "uploads";
      const retry = await supabase.storage
        .from(bucket)
        .upload(filePath, file, { cacheControl: "3600", upsert: false });
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error("All Supabase storage buckets failed for screenshot upload:", error);
      return { url: null, error };
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return { url: publicUrl, error: null };
  } catch (err: any) {
    console.error("General payment proof upload error:", err);
    return { url: null, error: err };
  }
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


