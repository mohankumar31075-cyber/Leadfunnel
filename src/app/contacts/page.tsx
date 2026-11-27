"use client";
import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import ContactTable from "@/components/ContactTable";
import ContactDrawer from "@/components/ContactDrawer";
import type { Contact } from "@/lib/types";
import { Loader2, Database } from "lucide-react";

export default function ContactsPage() {
  const [query, setQuery] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  const [selected, setSelected] = useState<Contact | null>(null);
  const [statusFilter, setStatusFilter] = useState("");

  const fetchContacts = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/contacts?${params.toString()}`);
    const data = await res.json();
    setContacts(data.contacts || []);
    setSource(data._source || "");
    setLoading(false);
  };

  useEffect(() => { fetchContacts(); }, [statusFilter]);

  const handleSave = async (c: Contact) => {
    await fetch("/api/contacts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...c, status: "saved" }) });
    setContacts((prev) => prev.map((p) => (p.id === c.id ? { ...p, status: "saved" } : p)));
  };

  const handleDelete = async (c: Contact) => {
    await fetch(`/api/contacts?id=${c.id}`, { method: "DELETE" });
    setContacts((prev) => prev.filter((p) => p.id !== c.id));
    setSelected(null);
  };

  return (
    <div>
      <Topbar query={query} setQuery={setQuery} onSearch={fetchContacts} />
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold text-[#0f1b3d]">Saved Contacts (CRM)</h1>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><Database className="w-3 h-3" /> Stored in Supabase <code>contacts</code> table · Source: <b className="uppercase">{source}</b> · API: <code>/api/contacts</code></p>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white">
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="saved">Saved</option>
            <option value="contacted">Contacted</option>
            <option value="replied">Replied</option>
            <option value="converted">Converted</option>
          </select>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400"><Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading contacts...</div>
        ) : (
          <ContactTable contacts={contacts} onSelect={setSelected} onSave={handleSave} />
        )}
        {selected && (
          <div>
            <ContactDrawer contact={selected} onClose={() => setSelected(null)} onSave={handleSave} />
            <button onClick={() => handleDelete(selected)} className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white text-sm px-4 py-2 rounded-lg">Delete this contact</button>
          </div>
        )}
      </div>
    </div>
  );
}
