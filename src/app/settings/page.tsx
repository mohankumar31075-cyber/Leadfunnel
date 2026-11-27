"use client";
import { useState } from "react";
import Topbar from "@/components/Topbar";
import { Database, Key, Code2, CheckCircle2, XCircle, Copy, ExternalLink } from "lucide-react";

const apiEndpoints = [
  { method: "GET", path: "/api/apollo/people/search", desc: "Search people (Apollo People Search mirror)", params: "q, person_titles[], person_seniorities[], q_organization_industry_tag_ids[], person_locations[], page, per_page" },
  { method: "GET", path: "/api/apollo/organizations/search", desc: "Search companies (Apollo Organization Search mirror)", params: "q, page, per_page" },
  { method: "POST", path: "/api/apollo/people/match", desc: "Enrich a person by name/domain/LinkedIn/email", params: "{ first_name, last_name, domain, linkedin_url }" },
  { method: "POST", path: "/api/apollo/organizations/enrich", desc: "Enrich a company by domain", params: "{ domain }" },
  { method: "GET", path: "/api/contacts", desc: "Fetch saved customer details from Supabase", params: "q, status, page, per_page" },
  { method: "POST", path: "/api/contacts", desc: "Save customer details to Supabase (upsert by apollo_id)", params: "full contact JSON" },
  { method: "GET", path: "/api/companies", desc: "List companies from Supabase", params: "q" },
  { method: "GET", path: "/api/sequences", desc: "List outreach sequences", params: "—" },
  { method: "POST", path: "/api/sequences/enroll", desc: "Enroll contacts into a sequence", params: "{ sequence_id, contact_ids[] }" },
  { method: "POST", path: "/api/sequences/send", desc: "Send next email step to enrolled contacts (renders {{first_name}}, {{company}})", params: "{ sequence_id }" },
  { method: "GET", path: "/api/export?type=contacts", desc: "Download contacts/companies as CSV", params: "type, status, q" },
  { method: "POST", path: "/api/credits", desc: "Deduct credits on email/phone reveal", params: "{ action, amount, contact_id }" },
];

export default function SettingsPage() {
  const [copied, setCopied] = useState("");
  const copy = (text: string) => { navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(""), 1500); };

  return (
    <div>
      <Topbar query="" setQuery={() => {}} onSearch={() => {}} />
      <div className="p-5 max-w-4xl">
        <h1 className="text-lg font-bold text-[#0f1b3d]">Settings & APIs</h1>
        <p className="text-sm text-slate-500 mt-1">How customer details are stored, fetched, and synced with Apollo.</p>

        {/* Data flow */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mt-5">
          <h2 className="font-semibold flex items-center gap-2"><Database className="w-4 h-4" /> How customer details are stored & fetched</h2>
          <div className="mt-4 grid md:grid-cols-3 gap-3 text-sm">
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="font-medium text-xs uppercase tracking-wide text-slate-400">1. Search</p>
              <p className="mt-1 text-slate-600">Frontend calls <code className="bg-white px-1 rounded border text-xs">/api/apollo/people/search</code> → proxies to Apollo API if <code className="bg-white px-1 rounded border text-xs">APOLLO_API_KEY</code> set, else queries Supabase <code className="bg-white px-1 rounded border text-xs">contacts</code>, else mock data.</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="font-medium text-xs uppercase tracking-wide text-slate-400">2. Save</p>
              <p className="mt-1 text-slate-600">Click <b>Save</b> → <code className="bg-white px-1 rounded border text-xs">POST /api/contacts</code> → upserts into Supabase <code className="bg-white px-1 rounded border text-xs">contacts</code> (deduped by <code className="bg-white px-1 rounded border text-xs">apollo_id</code>). Company auto-linked via <code className="bg-white px-1 rounded border text-xs">company_domain</code>.</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="font-medium text-xs uppercase tracking-wide text-slate-400">3. Fetch</p>
              <p className="mt-1 text-slate-600">Contacts page calls <code className="bg-white px-1 rounded border text-xs">GET /api/contacts</code> → Supabase with filters (<code className="bg-white px-1 rounded border text-xs">status, q</code>). Reveal email deducts credit via <code className="bg-white px-1 rounded border text-xs">/api/credits</code>.</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1.5 rounded-full"><CheckCircle2 className="w-3.5 h-3.5" /> Supabase Postgres</span>
            <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2.5 py-1.5 rounded-full"><CheckCircle2 className="w-3.5 h-3.5" /> Apollo API (optional)</span>
            <span className="flex items-center gap-1 bg-slate-100 text-slate-600 px-2.5 py-1.5 rounded-full"><XCircle className="w-3.5 h-3.5" /> Mock fallback (no keys needed)</span>
          </div>
        </div>

        {/* Env setup */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mt-4">
          <h2 className="font-semibold flex items-center gap-2"><Key className="w-4 h-4" /> Environment variables (.env.local)</h2>
          <pre className="mt-3 bg-[#0f1b3d] text-emerald-300 text-xs p-4 rounded-lg overflow-x-auto">{`# Supabase (get from supabase.com → Project → Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server-only, never expose

# Apollo.io (optional — enables live data)
# Get from app.apollo.io → Settings → Integrations → Apollo API
APOLLO_API_KEY=your-apollo-api-key`}</pre>
          <p className="text-xs text-slate-400 mt-2">Run <code className="bg-slate-100 px-1 rounded">supabase/schema.sql</code> in Supabase SQL Editor to create tables. Without keys, the app runs on realistic mock data.</p>
        </div>

        {/* API reference */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mt-4">
          <h2 className="font-semibold flex items-center gap-2"><Code2 className="w-4 h-4" /> API Reference</h2>
          <div className="mt-3 divide-y divide-slate-100">
            {apiEndpoints.map((e) => (
              <div key={e.path} className="py-3 flex items-start gap-3">
                <span className={`text-[11px] font-bold px-2 py-1 rounded shrink-0 ${e.method === "GET" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`}>{e.method}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono font-medium">{e.path}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{e.desc}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Params: {e.params}</p>
                </div>
                <button onClick={() => copy(e.path)} className="text-slate-400 hover:text-slate-600 shrink-0">{copied === e.path ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}</button>
              </div>
            ))}
          </div>
          <a href="https://docs.apollo.io/reference" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 mt-3 hover:underline">Apollo API docs <ExternalLink className="w-3 h-3" /></a>
        </div>
      </div>
    </div>
  );
}
