"use client";
import type { Contact } from "@/lib/types";
import { X, Globe, Mail, Phone, MapPin, Building2, Briefcase, Tag, Save, Zap, ExternalLink } from "lucide-react";

export default function ContactDrawer({ contact, onClose, onSave }: { contact: Contact; onClose: () => void; onSave: (c: Contact) => void }) {
  const name = contact.full_name || `${contact.first_name || ""} ${contact.last_name || ""}`.trim();
  const isSaved = contact.status === "saved" || contact.status === "contacted" || contact.status === "converted";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between z-10">
          <h3 className="font-semibold">Contact Profile</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0f1b3d] to-blue-600 flex items-center justify-center text-white text-xl font-bold">
              {name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-[#0f1b3d]">{name}</h2>
              <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5"><Briefcase className="w-3.5 h-3.5" />{contact.title || "—"}</p>
              <p className="text-sm text-slate-500 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" />{contact.company_name || "—"}</p>
              <div className="flex gap-2 mt-2">
                {contact.linkedin_url && <a href={contact.linkedin_url} target="_blank" rel="noreferrer" className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1.5 rounded-lg flex items-center gap-1 font-medium"><Globe className="w-3.5 h-3.5" /> LinkedIn <ExternalLink className="w-3 h-3" /></a>}
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1.5 rounded-lg capitalize">{contact.seniority || "—"}</span>
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1.5 rounded-lg capitalize">{contact.status || "new"}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contact Details</h4>
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              <div className="flex items-center gap-3 px-4 py-3"><Mail className="w-4 h-4 text-slate-400" /><div className="flex-1"><p className="text-xs text-slate-400">Email</p><p className="text-sm font-medium">{contact.email || "Not revealed"}</p></div>{contact.email_status && <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full">{contact.email_status}</span>}</div>
              <div className="flex items-center gap-3 px-4 py-3"><Phone className="w-4 h-4 text-slate-400" /><div><p className="text-xs text-slate-400">Phone</p><p className="text-sm font-medium">{contact.phone || "—"}</p></div></div>
              <div className="flex items-center gap-3 px-4 py-3"><MapPin className="w-4 h-4 text-slate-400" /><div><p className="text-xs text-slate-400">Location</p><p className="text-sm font-medium">{contact.location || "—"}</p></div></div>
              <div className="flex items-center gap-3 px-4 py-3"><Building2 className="w-4 h-4 text-slate-400" /><div><p className="text-xs text-slate-400">Company</p><p className="text-sm font-medium">{contact.company_name} · {contact.industry}</p></div></div>
            </div>
          </div>

          {contact.tags && contact.tags.length > 0 && (
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> Tags</h4>
              <div className="flex flex-wrap gap-1.5">{contact.tags.map((t) => <span key={t} className="text-xs bg-slate-100 px-2.5 py-1 rounded-full">{t}</span>)}</div>
            </div>
          )}

          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Enrichment</h4>
            <p className="text-xs text-slate-500 leading-relaxed">Data synced via <code className="bg-white px-1 rounded border">/api/apollo/people/match</code>. Stored in Supabase <code className="bg-white px-1 rounded border">contacts</code> table. Reveal email/phone deducts 1 credit via <code className="bg-white px-1 rounded border">/api/credits</code>.</p>
          </div>

          <div className="mt-6 flex gap-2">
            <button onClick={() => onSave(contact)} disabled={isSaved} className="flex-1 bg-[#0f1b3d] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#1a2a5a] disabled:opacity-50 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> {isSaved ? "Saved to CRM" : "Save to CRM"}
            </button>
            <button className="flex-1 border border-slate-200 text-sm font-medium py-2.5 rounded-lg hover:bg-slate-50 flex items-center justify-center gap-2">
              <Zap className="w-4 h-4" /> Add to Sequence
            </button>
          </div>
          <p className="text-[11px] text-slate-400 text-center mt-3">Apollo ID: {contact.apollo_id || contact.id} · Source: {contact.source || "apollo_search"}</p>
        </div>
      </div>
    </div>
  );
}
