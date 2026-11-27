"use client";
import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import type { Company } from "@/lib/types";
import { Loader2, Building2, MapPin, Users, ExternalLink, Database } from "lucide-react";

export default function CompaniesPage() {
  const [query, setQuery] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");

  const fetchCompanies = async () => {
    setLoading(true);
    const res = await fetch(`/api/apollo/organizations/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setCompanies(data.organizations || []);
    setSource(data._source || "");
    setLoading(false);
  };

  useEffect(() => { fetchCompanies(); }, []);

  return (
    <div>
      <Topbar query={query} setQuery={setQuery} onSearch={fetchCompanies} />
      <div className="p-5">
        <h1 className="text-lg font-bold text-[#0f1b3d]">Companies</h1>
        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 mb-4"><Database className="w-3 h-3" /> Source: <b className="uppercase">{source}</b> · API: <code>/api/apollo/organizations/search</code></p>
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400"><Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {companies.map((c) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#0f1b3d] flex items-center justify-center shrink-0"><Building2 className="w-5 h-5 text-white" /></div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#0f1b3d] truncate">{c.name}</h3>
                    <p className="text-xs text-slate-400">{c.domain}</p>
                  </div>
                  {c.website && <a href={c.website} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-600"><ExternalLink className="w-4 h-4" /></a>}
                </div>
                <p className="text-sm text-slate-500 mt-3 line-clamp-2">{c.description || "—"}</p>
                <div className="flex flex-wrap gap-2 mt-3 text-xs">
                  <span className="bg-slate-100 px-2 py-1 rounded-full">{c.industry}</span>
                  <span className="bg-slate-100 px-2 py-1 rounded-full flex items-center gap-1"><Users className="w-3 h-3" />{c.employee_count?.toLocaleString() || c.size}</span>
                  <span className="bg-slate-100 px-2 py-1 rounded-full flex items-center gap-1"><MapPin className="w-3 h-3" />{c.city}, {c.country}</span>
                </div>
                {c.tech_stack && c.tech_stack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">{c.tech_stack.map((t) => <span key={t} className="text-[11px] border border-slate-200 px-2 py-0.5 rounded-full text-slate-500">{t}</span>)}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
