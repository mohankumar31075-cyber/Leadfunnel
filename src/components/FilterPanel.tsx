"use client";
import { useState } from "react";
import { ChevronDown, X, RotateCcw } from "lucide-react";
import { industries, seniorities, companySizes } from "@/lib/mock-data";

export type FilterState = {
  title: string;
  seniority: string[];
  industry: string[];
  companySize: string[];
  location: string;
};

const defaultFilters: FilterState = { title: "", seniority: [], industry: [], companySize: [], location: "" };

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-100 py-3">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between text-sm font-semibold text-slate-700">
        {title} <ChevronDown className={`w-4 h-4 transition ${open ? "" : "-rotate-90"}`} />
      </button>
      {open && <div className="mt-2 space-y-1.5">{children}</div>}
    </div>
  );
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`text-xs px-2.5 py-1.5 rounded-full border transition ${active ? "bg-[#0f1b3d] text-white border-[#0f1b3d]" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}>
      {label}
    </button>
  );
}

export default function FilterPanel({ filters, setFilters, onApply }: { filters: FilterState; setFilters: (f: FilterState) => void; onApply: () => void }) {
  const toggle = (key: keyof FilterState, val: string) => {
    const arr = filters[key] as string[];
    setFilters({ ...filters, [key]: arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val] });
  };
  const activeCount = filters.seniority.length + filters.industry.length + filters.companySize.length + (filters.title ? 1 : 0) + (filters.location ? 1 : 0);

  return (
    <div className="w-72 shrink-0 border-r border-slate-200 bg-white p-4 overflow-y-auto h-[calc(100vh-3.5rem)] sticky top-14">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">Filters {activeCount > 0 && <span className="ml-1 bg-[#0f1b3d] text-white text-[11px] px-1.5 py-0.5 rounded-full">{activeCount}</span>}</h3>
        <button onClick={() => { setFilters(defaultFilters); onApply(); }} className="text-xs text-slate-500 flex items-center gap-1 hover:text-slate-700">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Active filter chips */}
      {(activeCount > 0) && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {filters.title && <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">{filters.title} <button onClick={() => setFilters({ ...filters, title: "" })}><X className="w-3 h-3" /></button></span>}
          {filters.seniority.map((s) => <span key={s} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">{s} <button onClick={() => toggle("seniority", s)}><X className="w-3 h-3" /></button></span>)}
          {filters.industry.map((s) => <span key={s} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">{s} <button onClick={() => toggle("industry", s)}><X className="w-3 h-3" /></button></span>)}
        </div>
      )}

      <Section title="Person Title">
        <input value={filters.title} onChange={(e) => setFilters({ ...filters, title: e.target.value })} placeholder="e.g. VP, Head of Growth" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d]" />
      </Section>

      <Section title="Seniority">
        <div className="flex flex-wrap gap-1.5">
          {seniorities.map((s) => <Chip key={s} label={s} active={filters.seniority.includes(s)} onClick={() => toggle("seniority", s)} />)}
        </div>
      </Section>

      <Section title="Company Industry">
        <div className="flex flex-wrap gap-1.5">
          {industries.map((s) => <Chip key={s} label={s} active={filters.industry.includes(s)} onClick={() => toggle("industry", s)} />)}
        </div>
      </Section>

      <Section title="Company Size">
        <div className="flex flex-wrap gap-1.5">
          {companySizes.map((s) => <Chip key={s} label={s} active={filters.companySize.includes(s)} onClick={() => toggle("companySize", s)} />)}
        </div>
      </Section>

      <Section title="Location">
        <input value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} placeholder="City, state or country" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d]" />
      </Section>

      <button onClick={onApply} className="w-full mt-4 bg-[#0f1b3d] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#1a2a5a]">Apply filters</button>
      <p className="text-[11px] text-slate-400 text-center mt-2">Filters call <code className="bg-slate-100 px-1 rounded">/api/apollo/people/search</code></p>
    </div>
  );
}
