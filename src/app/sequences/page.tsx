"use client";
import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import type { Sequence, Contact } from "@/lib/types";
import { Loader2, Mail, Play, Pause, Plus, Database, Send, Users, CheckCircle2, X } from "lucide-react";

export default function SequencesPage() {
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [sending, setSending] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const fetchSeq = async () => {
    setLoading(true);
    const res = await fetch("/api/sequences");
    const data = await res.json();
    setSequences(data.sequences || []);
    setSource(data._source || "");
    setLoading(false);
  };
  useEffect(() => { fetchSeq(); }, []);

  const fetchEnrollments = async (seqId: string) => {
    const res = await fetch(`/api/sequences/enroll?sequence_id=${seqId}`);
    const data = await res.json();
    setEnrollments(data.enrollments || []);
  };

  const fetchContacts = async () => {
    const res = await fetch("/api/contacts?per_page=50");
    const data = await res.json();
    setContacts(data.contacts || []);
  };

  const createSeq = async () => {
    if (!name.trim()) return;
    await fetch("/api/sequences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, status: "draft", steps: [{ type: "email", subject: "Quick idea for {{company}}", body: "Hi {{first_name}}, I saw {{company}} is growing fast...", delay_days: 0 }, { type: "email", subject: "Bumping this up", body: "Hi {{first_name}}, just following up on my last note...", delay_days: 3 }] }) });
    setName(""); setShowForm(false); fetchSeq();
  };

  const handleEnroll = async (seqId: string) => {
    if (contacts.length === 0) await fetchContacts();
    const res = await fetch("/api/sequences/enroll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sequence_id: seqId, contact_ids: contacts.map((c) => c.id) }) });
    const data = await res.json();
    setToast(`Enrolled ${data.enrolled ?? contacts.length} contacts (${data._source})`);
    setTimeout(() => setToast(""), 3000);
    fetchEnrollments(seqId);
  };

  const handleSend = async (seqId: string) => {
    setSending(seqId);
    const res = await fetch("/api/sequences/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sequence_id: seqId }) });
    const data = await res.json();
    setSending(null);
    setToast(data.sent ? `Sent step to ${data.sent} contacts (${data._source})` : (data.note || "No emails sent"));
    setTimeout(() => setToast(""), 4000);
    fetchEnrollments(seqId);
  };

  const toggleExpand = (id: string) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    fetchEnrollments(id);
    fetchContacts();
  };

  return (
    <div>
      <Topbar query="" setQuery={() => {}} onSearch={() => {}} />
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold text-[#0f1b3d]">Sequences</h1>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><Database className="w-3 h-3" /> Source: <b className="uppercase">{source}</b> · APIs: <code>/api/sequences</code> · <code>/api/sequences/enroll</code> · <code>/api/sequences/send</code></p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="bg-[#0f1b3d] text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> New Sequence</button>
        </div>

        {showForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 mb-4 flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Sequence name e.g. Q1 Fintech Outreach" className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            <button onClick={createSeq} className="bg-[#0f1b3d] text-white text-sm px-4 py-2 rounded-lg">Create</button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400"><Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading...</div>
        ) : (
          <div className="space-y-3">
            {sequences.map((s) => (
              <div key={s.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-5 flex items-center gap-4 cursor-pointer" onClick={() => toggleExpand(s.id)}>
                  <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Mail className="w-5 h-5 text-blue-600" /></div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#0f1b3d]">{s.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{s.steps?.length || 0} steps · {s.steps?.map((st) => st.subject).join(" → ")}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${s.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{s.status}</span>
                  <button onClick={(e) => { e.stopPropagation(); handleSend(s.id); }} disabled={sending === s.id} className="bg-[#0f1b3d] text-white text-sm px-3 py-2 rounded-lg flex items-center gap-1.5 hover:bg-[#1a2a5a] disabled:opacity-50">
                    {sending === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send step
                  </button>
                  <button onClick={(e) => e.stopPropagation()} className="border border-slate-200 text-sm px-3 py-2 rounded-lg flex items-center gap-1.5 hover:bg-slate-50">
                    {s.status === "active" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />} {s.status === "active" ? "Pause" : "Activate"}
                  </button>
                </div>

                {expanded === s.id && (
                  <div className="border-t border-slate-100 p-5 bg-slate-50">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2"><Users className="w-4 h-4" /> Enrolled contacts ({enrollments.length})</h4>
                      <button onClick={() => handleEnroll(s.id)} className="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-lg font-medium hover:bg-slate-100">Enroll all saved contacts</button>
                    </div>
                    {enrollments.length === 0 ? (
                      <p className="text-xs text-slate-400">No enrollments yet. Click &quot;Enroll all saved contacts&quot; to add your CRM contacts to this sequence, then &quot;Send step&quot; to email them.</p>
                    ) : (
                      <div className="space-y-2">
                        {enrollments.map((en) => (
                          <div key={en.id} className="bg-white border border-slate-200 rounded-lg px-4 py-3 flex items-center gap-3 text-sm">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{en.contacts?.full_name || en.contact_id}</p>
                              <p className="text-xs text-slate-400 truncate">{en.contacts?.title} · {en.contacts?.company_name} · {en.contacts?.email}</p>
                            </div>
                            <span className="text-xs text-slate-500">Step {en.step}</span>
                            <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${en.status === "active" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{en.status}</span>
                            {en.last_contacted_at && <span className="text-[11px] text-slate-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-600" /> {new Date(en.last_contacted_at).toLocaleDateString()}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-400 mt-3">Sending renders <code>{`{{first_name}}`}</code>, <code>{`{{company}}`}</code> per contact and logs to <code>email_logs</code>. Wire <code>RESEND_API_KEY</code> in <code>/api/sequences/send</code> for real delivery.</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      {toast && <div className="fixed bottom-5 right-5 bg-[#0f1b3d] text-white text-sm px-4 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{toast}</div>}
    </div>
  );
}
