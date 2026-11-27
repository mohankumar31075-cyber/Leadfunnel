"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Users, Building2, Mail, Settings, Zap, BarChart3, PhoneCall, Database, HelpCircle, LogOut } from "lucide-react";
import { createClient, isAuthConfigured } from "@/lib/supabase-client";

const nav = [
  { href: "/", label: "Search", icon: Search },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/sequences", label: "Sequences", icon: Mail },
  { href: "/settings", label: "Settings & APIs", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const load = async () => {
      if (isAuthConfigured()) {
        const supabase = createClient();
        const { data: { user } } = await supabase!.auth.getUser();
        if (user) setUser({ name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User", email: user.email || "" });
      } else {
        const demo = localStorage.getItem("lf_demo_user");
        if (demo) { const d = JSON.parse(demo); setUser({ name: d.name || "Demo User", email: d.email || "" }); }
      }
    };
    load();
  }, []);

  const handleLogout = async () => {
    if (isAuthConfigured()) {
      const supabase = createClient();
      await supabase!.auth.signOut();
    }
    localStorage.removeItem("lf_demo_user");
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="w-60 shrink-0 border-r border-slate-200 bg-white flex flex-col h-screen sticky top-0">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-[#0f1b3d] flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" fill="white" />
        </div>
        <div>
          <p className="font-bold text-[#0f1b3d] leading-none text-[15px]">LeadFunnel</p>
          <p className="text-[11px] text-slate-400">Apollo-style CRM</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Prospecting</p>
        {nav.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${active ? "bg-[#0f1b3d] text-white" : "text-slate-600 hover:bg-slate-100"}`}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}

        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-6 mb-2">Engage</p>
        <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"><PhoneCall className="w-4 h-4" /> Meetings</a>
        <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"><BarChart3 className="w-4 h-4" /> Analytics</a>

        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-6 mb-2">Data</p>
        <a href="/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"><Database className="w-4 h-4" /> Supabase DB</a>
        <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"><HelpCircle className="w-4 h-4" /> Help & Docs</a>
      </nav>

      <div className="p-3 border-t border-slate-100">
        <div className="bg-[#0f1b3d] rounded-xl p-4 text-white">
          <p className="text-sm font-semibold">87 credits left</p>
          <p className="text-xs text-slate-300 mt-1">Reveal emails & phones. Resets monthly.</p>
          <button className="mt-3 w-full bg-white text-[#0f1b3d] text-xs font-semibold py-2 rounded-lg">Upgrade plan</button>
        </div>
        <div className="flex items-center gap-2 mt-3 px-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name || "Guest"}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email || "Not logged in"}</p>
          </div>
          <button onClick={handleLogout} title="Log out" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-600">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
