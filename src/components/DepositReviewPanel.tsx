import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock3, ExternalLink, RefreshCw, ShieldAlert, XCircle } from "lucide-react";
import {
  DepositRequest, fetchDepositRequestsForStaff, getPrivateFileLink, reviewDepositRequest
} from "../utils/supabase";

export default function DepositReviewPanel() {
  const [requests, setRequests] = useState<DepositRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try { setRequests(await fetchDepositRequestsForStaff()); setNotice(""); }
    catch (error: any) { setNotice(error?.message || "Could not load deposit requests. Check staff permissions."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const openReceipt = async (path: string) => {
    const newTab = window.open("about:blank", "_blank");
    const result = await getPrivateFileLink(path);
    if (result.error || !result.url) {
      newTab?.close();
      setNotice(result.error?.message || "Could not create a secure receipt link.");
      return;
    }
    if (newTab) newTab.location.href = result.url;
    else setNotice("Your browser blocked the receipt window. Allow pop-ups and try again.");
  };

  const review = async (request: DepositRequest, approved: boolean) => {
    const action = approved ? "approve" : "reject";
    if (!window.confirm(`${approved ? "Approve" : "Reject"} this ₦${Number(request.amount).toLocaleString("en-NG")} deposit? ${approved ? "Approval credits the customer's wallet." : "Rejection does not credit the wallet."}`)) return;
    setBusyId(request.id); setNotice("");
    try {
      const { error } = await reviewDepositRequest(request.id, approved);
      if (error) throw error;
      setNotice(approved ? "Deposit verified and credited to the customer's wallet." : "Deposit request rejected.");
      await refresh();
    } catch (error: any) { setNotice(error?.message || `Could not ${action} this deposit.`); }
    finally { setBusyId(null); }
  };

  const pending = requests.filter(item => item.status === "pending");
  const reviewed = requests.filter(item => item.status !== "pending");

  return (
    <section className="space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">Finance operations</p><h2 className="mt-1 text-2xl font-semibold text-zinc-950 dark:text-white">Deposit verification</h2><p className="mt-1 text-xs text-zinc-500">Review the transfer reference and receipt before approving a wallet credit.</p></div>
        <button onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:border-amber-400 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
      </div>
      {notice && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">{notice}</div>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"><p className="text-[10px] uppercase tracking-wider text-zinc-500">Pending review</p><p className="mt-2 text-2xl font-semibold text-amber-700">{pending.length}</p></div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"><p className="text-[10px] uppercase tracking-wider text-zinc-500">Approved</p><p className="mt-2 text-2xl font-semibold text-emerald-700">{requests.filter(item => item.status === "approved").length}</p></div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"><p className="text-[10px] uppercase tracking-wider text-zinc-500">Rejected</p><p className="mt-2 text-2xl font-semibold text-zinc-700 dark:text-zinc-200">{requests.filter(item => item.status === "rejected").length}</p></div>
      </div>
      {loading ? <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">Loading deposit requests…</div> : requests.length === 0 ? <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-zinc-900"><ShieldAlert className="mx-auto h-8 w-8 text-zinc-400" /><p className="mt-3 text-sm font-semibold text-zinc-800 dark:text-white">No deposit requests yet</p><p className="mt-1 text-xs text-zinc-500">Customer submissions will appear here.</p></div> : (
        <div className="space-y-3">
          {[...pending, ...reviewed].map(request => (
            <article key={request.id} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-lg font-semibold tabular-nums text-zinc-950 dark:text-white">₦{Number(request.amount).toLocaleString("en-NG", { minimumFractionDigits: 2 })}</p><p className="mt-1 text-xs text-zinc-500">{request.payment_method} · Ref: {request.payment_reference}</p><p className="mt-1 text-[10px] text-zinc-400">Customer account: {request.user_id.slice(0, 8)}…</p><p className="mt-1 text-[10px] text-zinc-400">Submitted {new Date(request.created_at).toLocaleString()}</p></div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${request.status === "approved" ? "bg-emerald-50 text-emerald-700" : request.status === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>{request.status === "approved" ? <CheckCircle2 className="h-3 w-3" /> : request.status === "rejected" ? <XCircle className="h-3 w-3" /> : <Clock3 className="h-3 w-3" />}{request.status}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {request.proof_path && <button onClick={() => void openReceipt(request.proof_path!)} className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-[11px] font-semibold text-zinc-700 hover:border-amber-400 dark:border-zinc-700 dark:text-zinc-200"><ExternalLink className="h-3.5 w-3.5" /> Open private receipt</button>}
                {request.status === "pending" && <><button disabled={busyId === request.id} onClick={() => void review(request, true)} className="rounded-lg bg-emerald-700 px-3 py-2 text-[11px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">{busyId === request.id ? "Saving…" : "Verify & credit"}</button><button disabled={busyId === request.id} onClick={() => void review(request, false)} className="rounded-lg border border-red-200 px-3 py-2 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/30">Reject</button></>}
              </div>
              {request.review_note && <p className="mt-3 text-xs text-zinc-500">Review note: {request.review_note}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
