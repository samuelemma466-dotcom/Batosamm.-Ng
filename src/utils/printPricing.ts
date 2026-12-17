import { supabase } from "./supabase";
import { BatoPricingConfig } from "./pricingConfig";

export async function fetchPrintPricing(): Promise<BatoPricingConfig | null> {
  const { data, error } = await supabase.from("print_pricing").select("*").eq("id", 1).single();
  if (error || !data) {
    console.error("Could not load authoritative print pricing:", error);
    return null;
  }
  return {
    cacBusinessName: Number(data.cac_business_name),
    cacLtd: Number(data.cac_ltd),
    cacNgo: Number(data.cac_ngo),
    printMono: Number(data.print_mono),
    printColor: Number(data.print_color),
    finishSpiral: Number(data.finish_spiral),
    finishHardback: Number(data.finish_hardback),
    finishLaminating: Number(data.finish_laminating),
    finishStapling: Number(data.finish_stapling),
    nairaRate: Number(data.naira_rate)
  };
}

export async function savePrintPricing(config: BatoPricingConfig): Promise<{ success: boolean; error: any }> {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return { success: false, error: authError || new Error("Sign in required.") };
  const { error } = await supabase.from("print_pricing").update({
    cac_business_name: config.cacBusinessName,
    cac_ltd: config.cacLtd,
    cac_ngo: config.cacNgo,
    print_mono: config.printMono,
    print_color: config.printColor,
    finish_spiral: config.finishSpiral,
    finish_hardback: config.finishHardback,
    finish_laminating: config.finishLaminating,
    finish_stapling: config.finishStapling,
    naira_rate: config.nairaRate,
    updated_at: new Date().toISOString(),
    updated_by: authData.user.id
  }).eq("id", 1);
  return { success: !error, error };
}
