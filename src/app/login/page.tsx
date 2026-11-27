"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isAuthConfigured } from "@/lib/supabase-client";
import { Zap, Mail, Lock, Loader2, AlertCircle, Globe, Building2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [magicSent, setMagicSent] = useState(false);
  const configured = isAuthConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!configured) {
      // Demo mode: bypass auth
      localStorage.setItem("lf_demo_user", JSON.stringify({ email, name: email.split("@")[0] }));
      router.push("/");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); return; }
    router.push("/");
    router.refresh();
  };

  const handleMagicLink = async () => {
    if (!email) { setError("Enter your email first"); return; }
    if (!configured) { setMagicSent(true); return; }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase!.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });
    if (error) setError(error.message);
    else setMagicSent(true);
    setLoading(false);
  };

  const handleGoogle = async () => {
    if (!configured) { localStorage.setItem("lf_demo_user", JSON.stringify({ email: "demo@gmail.com", name: "Demo User" })); router.push("/"); return; }
    const supabase = createClient();
    await supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — Apollo-style promo panel */}
      <div className="hidden lg:flex w-1/2 bg-[#0f1b3d] text-white flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center"><Zap className="w-5 h-5 text-[#0f1b3d]" fill="#0f1b3d" /></div>
          <span className="font-bold text-lg">LeadFunnel</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">Prospect, connect,<br />and convert leads faster.</h1>
          <p className="text-slate-300 mt-4 max-w-md">Search 275M+ people & companies, enrich contacts, save to your CRM, and run sequences — all in one place.</p>
          <div className="mt-8 space-y-3">
            {["275M+ verified contacts & companies", "Real-time enrichment via Apollo API", "Supabase-powered CRM storage", "Sequences & credit-based reveals"].map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm text-slate-200"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />{f}</div>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-400">1,000,000+ salespeople use LeadFunnel to prospect smarter.</p>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-9 h-9 rounded-lg bg-[#0f1b3d] flex items-center justify-center"><Zap className="w-5 h-5 text-white" fill="white" /></div>
            <span className="font-bold text-lg text-[#0f1b3d]">LeadFunnel</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0f1b3d]">Log In</h2>
          <p className="text-sm text-slate-500 mt-1">Welcome back to your workspace.</p>

          {!configured && (
            <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3 py-2.5 rounded-lg flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span><b>Demo mode</b> — Supabase not configured. Any email/password works. Add Supabase keys in <code>.env.local</code> for real auth.</span>
            </div>
          )}

          {magicSent ? (
            <div className="mt-6 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-lg">
              Magic link sent to <b>{email}</b>. Check your inbox to log in.
            </div>
          ) : (
            <>
              <div className="mt-6 space-y-2">
                <button onClick={handleGoogle} className="w-full border border-slate-200 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-slate-50">
                  <Globe className="w-4 h-4" /> Log In with Google
                </button>
                <button className="w-full border border-slate-200 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-slate-50">
                  <Building2 className="w-4 h-4" /> Log In with your Organization (SSO)
                </button>
              </div>
              <div className="flex items-center gap-3 my-5"><div className="flex-1 h-px bg-slate-200" /><span className="text-xs text-slate-400">Or</span><div className="flex-1 h-px bg-slate-200" /></div>

              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-600">Email</label>
                  <div className="relative mt-1">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d]" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">Password</label>
                  <div className="relative mt-1">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d]" />
                  </div>
                </div>
                {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
                <button type="submit" disabled={loading} className="w-full bg-[#0f1b3d] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#1a2a5a] disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />} Log In
                </button>
                <label className="flex items-center gap-2 text-xs text-slate-500"><input type="checkbox" defaultChecked /> Keep me signed in</label>
              </form>

              <div className="flex items-center justify-between mt-4 text-xs">
                <button onClick={handleMagicLink} className="text-blue-600 hover:underline">Email me a magic link</button>
                <a href="#" className="text-slate-500 hover:underline">Forgot password?</a>
              </div>
            </>
          )}

          <p className="text-sm text-slate-500 mt-8 text-center">
            Don&apos;t have an account? <Link href="/signup" className="text-[#0f1b3d] font-semibold hover:underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
