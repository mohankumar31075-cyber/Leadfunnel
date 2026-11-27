"use client";
import { useEffect, useState, useCallback } from "react";
import Topbar from "@/components/Topbar";
import FilterPanel, { type FilterState } from "@/components/FilterPanel";
import ContactTable from "@/components/ContactTable";
import ContactDrawer from "@/components/ContactDrawer";
import type { Contact } from "@/lib/types";
import { Users, Building2, Zap, TrendingUp, Loader2, Database, Wifi, Download } from "lucide-react";
import { contactsToCsv, downloadCsv } from "@/lib/csv";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>({ title: "", seniority: [], industry: [], companySize: [], location: "" });
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  const [selected, setSelected] = useState<Contact | null>(null);
  const [toast, setToast] = useState("");

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (filters.title) params.append("person_titles[]", filters.title);
      filters.seniority.forEach((s) => params.append("person_seniorities[]", s));
      filters.industry.forEach((s) => params.append("q_organization_industry_tag_ids[]", s));
      if (filters.location) params.append("person_locations[]", filters.location);
      params.set("per_page", "25");

      const res = await fetch(`/api/apollo/people/search?${params.toString()}`);
      const data = await res.json();
      setContacts(data.people || []);
      setTotal(data.pagination?.total_entries || 0);
      setSource(data._source || "");
    } catch {
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, [query, filters]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  const handleSave = async (c: Contact) => {
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...c, status: "saved", source: "apollo_search" }),
      });
      const data = await res.json();
      if (res.ok) {
        setContacts((prev) => prev.map((p) => (p.id === c.id ? { ...p, status: "saved" } : p)));
        if (selected?.id === c.id) setSelected({ ...c, status: "saved" });
        setToast(`Saved ${c.full_name || c.first_name} to CRM (${data._source})`);
        setTimeout(() => setToast(""), 3000);
      }
    } catch { /* noop */ }
  };

  return (
    <div>
      <Topbar query={query} setQuery={setQuery} onSearch={fetchContacts} />

      {/* Stats bar */}
      <div className="px-5 pt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: Users, label: "People found", value: total.toLocaleString(), sub: "matching filters" },
          { icon: Building2, label: "Companies", value: "8", sub: "in result set" },
          { icon: Zap, label: "Credits left", value: "87", sub: "of 100 this month" },
          { icon: TrendingUp, label: "Saved leads", value: contacts.filter((c) => c.status === "saved").length.toString(), sub: "in this view" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0f1b3d] flex items-center justify-center shrink-0"><s.icon className="w-5 h-5 text-white" /></div>
            <div>
              <p className="text-xl font-bold leading-none">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label} · {s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex mt-4">
        <FilterPanel filters={filters} setFilters={setFilters} onApply={fetchContacts} />
        <div className="flex-1 p-5 min-w-0">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-bold text-[#0f1b3d]">People Search</h1>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1"><Database className="w-3 h-3" /> Source: <b className="text-slate-600 uppercase">{source}</b></span>
                <span className="flex items-center gap-1"><Wifi className="w-3 h-3" /> API: <code>/api/apollo/people/search</code></span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{total} results</span>
              <button onClick={() => downloadCsv(`search-results-${new Date().toISOString().slice(0, 10)}.csv`, contactsToCsv(contacts))} className="border border-slate-200 bg-white text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-1.5 hover:bg-slate-50">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20 text-slate-400"><Loader2 className="w-6 h-6 animate-spin mr-2" /> Searching...</div>
          ) : (
            <ContactTable contacts={contacts} onSelect={setSelected} onSave={handleSave} />
          )}
        </div>
      </div>

      {selected && <ContactDrawer contact={selected} onClose={() => setSelected(null)} onSave={handleSave} />}
      {toast && <div className="fixed bottom-5 right-5 bg-[#0f1b3d] text-white text-sm px-4 py-3 rounded-xl shadow-lg z-50">{toast}</div>}
    </div>
  );
}
