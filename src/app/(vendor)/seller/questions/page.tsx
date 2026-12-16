"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";
interface Q { id: string; product_id?: string; product_title?: string; question: string; answer?: string | null; created_at?: string }
export default function SellerQuestionsPage() {
  const [rows, setRows] = useState<Q[]>([]); const [answers, setAnswers] = useState<Record<string,string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const load = async () => { const sb = getSupabaseBrowserClient(); if (!sb) return;
    const { data, error } = await sb.rpc("vendor_unanswered_questions");
    if (error) { setMsg(error.message); return; }
    if (Array.isArray(data)) setRows(data as Q[]); };
  useEffect(() => { load(); }, []);
  const answer = async (id: string) => { const sb = getSupabaseBrowserClient(); if (!sb || !answers[id]?.trim()) return;
    const { error } = await sb.rpc("answer_product_question", { p_question_id: id, p_answer: answers[id].trim() });
    if (error) { setMsg(error.message); return; }
    setMsg("Answer posted ✓"); load(); };
  return (<div className="min-h-screen bg-[#EAEDED] py-6 px-3"><div className="mx-auto max-w-2xl space-y-3">
    <Link href="/seller/dashboard" className="inline-flex items-center gap-1 text-sm font-bold"><ArrowLeft className="h-4 w-4" /> Dashboard</Link>
    <h1 className="text-lg font-extrabold">Customer Q&amp;A</h1>
    {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
    {rows.length === 0 && <div className="rounded-xl bg-white border p-5 text-sm text-gray-500">No unanswered questions. 🎉</div>}
    {rows.map(q => (<div key={q.id} className="rounded-xl bg-white border p-4 space-y-2">
      {q.product_title && <div className="text-xs font-bold text-gray-500">{q.product_title}</div>}
      <p className="text-sm font-semibold">{q.question}</p>
      <div className="flex gap-2"><input value={answers[q.id] ?? ""} onChange={e=>setAnswers({...answers,[q.id]:e.target.value})} placeholder="Write your answer…" className="flex-1 rounded border px-3 py-2 text-sm"/>
      <button onClick={()=>answer(q.id)} className="rounded-full bg-[#FFD814] border border-[#FCD200] px-4 py-2 text-sm font-bold">Answer</button></div>
    </div>))}
  </div></div>);
}
