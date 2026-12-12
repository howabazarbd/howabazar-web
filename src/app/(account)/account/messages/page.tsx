"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import { getSupabaseBrowserClient } from "@/infrastructure/supabase/client";

interface Thread { id: string; title: string; last_message: string | null; unread: number }
interface Msg { id: string; is_mine: boolean; body: string }

function MessagesInner() {
  const sp = useSearchParams();
  const vendorParam = sp.get("vendor");

  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");

  const loadThreads = async () => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    if (vendorParam) {
      const { data: tid } = await sb.rpc("chat_open_thread", { p_vendor_id: vendorParam, p_product_id: null });
      if (typeof tid === "string") setActiveId(tid);
    }
    const { data } = await sb.rpc("chat_threads");
    if (Array.isArray(data)) {
      setThreads(data as Thread[]);
      if (!vendorParam && !activeId && data[0]) setActiveId(String((data[0] as Thread).id));
    }
  };

  useEffect(() => { loadThreads(); }, [vendorParam]);

  useEffect(() => {
    if (!activeId) return;
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    sb.rpc("chat_messages", { p_thread_id: activeId }).then(({ data }) => {
      if (Array.isArray(data)) setMsgs(data as Msg[]);
    });
    sb.rpc("chat_mark_read", { p_thread_id: activeId });
  }, [activeId]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeId || !input.trim()) return;
    const text = input.trim().slice(0, 1000);
    setInput("");
    setMsgs((m) => [...m, { id: `tmp-${Date.now()}`, is_mine: true, body: text }]);
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    await sb.rpc("chat_send", { p_thread_id: activeId, p_body: text });
  };

  return (
    <div className="mx-auto w-full max-w-[1320px] lg:px-6 px-3 py-4">
      <div className="flex items-center gap-2 rounded-t-xl bg-white px-4 py-3 border-b">
        <Link href="/account" className="p-1 rounded hover:bg-gray-100"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="text-lg font-extrabold text-gray-900">Messages</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 rounded-b-xl bg-white border border-t-0 min-h-[60vh]">
        <div className="md:col-span-4 border-r divide-y">
          {threads.length === 0 ? (
            <p className="p-6 text-xs text-gray-400 text-center">No chats yet. Tap Chat on any Store page.</p>
          ) : (
            threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={`w-full p-3 text-left hover:bg-gray-50 ${activeId === t.id ? "bg-brand-redSoft/40" : ""}`}
              >
                <div className="text-sm font-bold text-gray-900">{t.title}</div>
                <div className="text-xs text-gray-500 truncate">{t.last_message || "New chat"}</div>
              </button>
            ))
          )}
        </div>
        <div className="md:col-span-8 flex flex-col">
          <div className="flex-1 p-4 space-y-2 overflow-y-auto max-h-[50vh]">
            {msgs.map((m) => (
              <div key={m.id} className={`flex ${m.is_mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-xs ${m.is_mine ? "bg-brand-red text-white" : "bg-gray-100 text-gray-900"}`}>
                  {m.body}
                </div>
              </div>
            ))}
          </div>
          {activeId && (
            <form onSubmit={send} className="flex gap-2 border-t p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." className="flex-1 rounded-full bg-gray-100 px-4 py-2 text-xs outline-none" />
              <button type="submit" className="rounded-full bg-brand-red p-2 text-white"><Send className="h-4 w-4" /></button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-gray-500">Loading messages...</div>}>
      <MessagesInner />
    </Suspense>
  );
}