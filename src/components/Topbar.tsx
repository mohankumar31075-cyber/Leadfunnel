"use client";
import { Search, Bell, Plus, ChevronDown, Zap } from "lucide-react";

export default function Topbar({ query, setQuery, onSearch }: { query: string; setQuery: (v: string) => void; onSearch: () => void }) {
  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center gap-4 px-5 sticky top-0 z-30">
      <div className="flex-1 max-w-xl relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
          placeholder="Search people, companies, titles... (try 'Bengaluru' or 'VP')"
          className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d] focus:border-transparent"
        />
      </div>
      <button onClick={onSearch} className="bg-[#0f1b3d] text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-[#1a2a5a]">Search</button>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden md:flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-full">
          <Zap className="w-3.5 h-3.5" /> 87 credits
        </div>
        <button className="flex items-center gap-1.5 border border-slate-200 text-sm px-3 py-2 rounded-lg hover:bg-slate-50">
          <Plus className="w-4 h-4" /> Create
        </button>
        <button className="relative p-2 rounded-lg hover:bg-slate-100">
          <Bell className="w-5 h-5 text-slate-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <button className="flex items-center gap-1.5 text-sm font-medium">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">M</div>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </header>
  );
}
