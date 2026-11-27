"use client";
import { useState } from "react";
import type { Contact } from "@/lib/types";
import { Eye, Plus, Globe, MapPin, Check, Loader2, Download, MailPlus } from "lucide-react";
import { contactsToCsv, downloadCsv } from "@/lib/csv";

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}
const avatarColors = ["bg-blue-500", "bg-purple-500", "bg-emerald-500", "bg-orange-500", "bg-pink-500", "bg-cyan-500"];

export default function ContactTable({ contacts, onSelect, onSave }: { contacts: Contact[]; onSelect: (c: Contact) => void; onSave: (c: Contact) => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState<string | null>(null);

  const toggle = (id: string) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };

  const handleSave = async (c: Contact) => {
    setSaving(c.id);
    await onSave(c);
    setSaving(null);
  };

  if (contacts.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-lg font-medium text-slate-700">No results found</p>
        <p className="text-sm text-slate-400 mt-1">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="bg-[#0f1b3d] text-white text-sm px-4 py-2.5 rounded-lg mb-3 flex items-center gap-3 flex-wrap">
          <span>{selected.size} selected</span>
          <button onClick={() => {
            const picked = contacts.filter((c) => selected.has(c.id));
            downloadCsv(`contacts-${new Date().toISOString().slice(0, 10)}.csv`, contactsToCsv(picked));
          }} className="bg-white/20 px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 hover:bg-white/30">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <a href="/sequences" className="bg-white/20 px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 hover:bg-white/30">
            <MailPlus className="w-3.5 h-3.5" /> Add to Sequence
          </a>
          <button onClick={() => setSelected(new Set())} className="ml-auto text-xs underline">Clear</button>
        </div>
      )}

      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
              <th className="px-4 py-3 w-10"><input type="checkbox" onChange={(e) => setSelected(e.target.checked ? new Set(contacts.map((c) => c.id)) : new Set())} /></th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {contacts.map((c, i) => {
              const name = c.full_name || `${c.first_name || ""} ${c.last_name || ""}`.trim() || "Unknown";
              const isSaved = c.status === "saved" || c.status === "contacted" || c.status === "converted";
              return (
                <tr key={c.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => onSelect(c)}>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                        {initials(name)}
                      </div>
                      <div>
                        <p className="font-medium text-[#0f1b3d]">{name}</p>
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          {c.linkedin_url ? <Globe className="w-3 h-3 text-blue-600" /> : null}
                          {c.seniority || "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{c.title || "—"}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-700">{c.company_name || "—"}</p>
                    <p className="text-xs text-slate-400">{c.industry || ""}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    <span className="flex items-center gap-1 text-xs"><MapPin className="w-3 h-3" />{c.city || c.location || "—"}</span>
                  </td>
                  <td className="px-4 py-3">
                    {c.email ? (
                      <span className="text-xs text-slate-600">{c.email} <span className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${c.email_status === "verified" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{c.email_status}</span></span>
                    ) : (
                      <button onClick={(e) => { e.stopPropagation(); onSelect(c); }} className="text-xs font-medium text-[#0f1b3d] border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> Reveal (1 credit)
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    {isSaved ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg"><Check className="w-3.5 h-3.5" /> Saved</span>
                    ) : (
                      <button disabled={saving === c.id} onClick={() => handleSave(c)} className="inline-flex items-center gap-1 text-xs font-medium bg-[#0f1b3d] text-white px-2.5 py-1.5 rounded-lg hover:bg-[#1a2a5a] disabled:opacity-50">
                        {saving === c.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />} Save
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
