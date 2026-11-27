"use client";
import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import type { Sequence } from "@/lib/types";
import { Loader2, Mail, Play, Pause, Plus, Database } from "lucide-react";

export default function SequencesPage() {
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");

  const fetchSeq = async () => {
    setLoading(true);
    const res = await fetch("/api/sequences");
    const data = await res.json();
    setSequences(data.sequences || []);
    setSource(data._source || "");
    setLoading(false);
  };
  useEffect(() => { fetchSeq(); }, []);

  const createSeq = async () => {
    if (!name.trim()) return;
    await fetch("/api/sequences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, status: "draft", steps: [{ type: "email", subject: "Hello {{first_name}}", body: "Hi {{first_name}}, ...", delay_days: 0 }] }) });
    setName(""); setShowForm(false); fetchSeq();
  };

  return (
    <div>
      <Topbar query="" setQuery={() => {}} onSearch={() => {}} />
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold text-[#0f1b3d]">Sequences</h1>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><Database className="w-3 h-3" /> Source: <b className="uppercase">{source}</b> · API: <code>/api/sequences</code></p>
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
              <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Mail className="w-5 h-5 text-blue-600" /></div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-[#0f1b3d]">{s.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{s.steps?.length || 0} steps · {s.steps?.map((st) => st.subject).join(" → ")}</p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${s.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{s.status}</span>
                <button className="border border-slate-200 text-sm px-3 py-2 rounded-lg flex items-center gap-1.5 hover:bg-slate-50">
                  {s.status === "active" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />} {s.status === "active" ? "Pause" : "Activate"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
