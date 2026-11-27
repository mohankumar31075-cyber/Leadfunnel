"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isAuthConfigured } from "@/lib/supabase-client";
import { Zap, Mail, Lock, User, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const configured = isAuthConfigured();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!configured) {
      localStorage.setItem("lf_demo_user", JSON.stringify({ email, name }));
      router.push("/");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase!.auth.signUp({ email, password, options: { data: { full_name: name } } });
    if (error) { setError(error.message); setLoading(false); return; }
    // Create profile row (for credits)
    if (data.user) {
      await supabase!.from("profiles").insert({ id: data.user.id, email, full_name: name, credits: 100 });
    }
    setDone(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-[#0f1b3d] text-white flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center"><Zap className="w-5 h-5 text-[#0f1b3d]" fill="#0f1b3d" /></div>
          <span className="font-bold text-lg">LeadFunnel</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">Start prospecting<br />in minutes.</h1>
          <p className="text-slate-300 mt-4 max-w-md">Free 100 credits on signup. No credit card required.</p>
        </div>
        <p className="text-xs text-slate-400">Join 1,000,000+ salespeople & marketers.</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold text-[#0f1b3d]">Sign Up</h2>
          <p className="text-sm text-slate-500 mt-1">Create your free account.</p>

          {!configured && (
            <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3 py-2.5 rounded-lg flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span><b>Demo mode</b> — any details work. Add Supabase keys for real accounts.</span>
            </div>
          )}

          {done ? (
            <div className="mt-6 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-lg flex gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Account created! Check <b>{email}</b> to confirm, then <Link href="/login" className="underline font-medium">log in</Link>.</span>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="mt-6 space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600">Full name</label>
                <div className="relative mt-1">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Mohan Kumar" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d]" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Work email</label>
                <div className="relative mt-1">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d]" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Password</label>
                <div className="relative mt-1">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f1b3d]" />
                </div>
              </div>
              {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              <button type="submit" disabled={loading} className="w-full bg-[#0f1b3d] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#1a2a5a] disabled:opacity-50 flex items-center justify-center gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create free account
              </button>
              <p className="text-[11px] text-slate-400 text-center">By signing up you agree to our Terms & Privacy Policy.</p>
            </form>
          )}

          <p className="text-sm text-slate-500 mt-8 text-center">
            Already have an account? <Link href="/login" className="text-[#0f1b3d] font-semibold hover:underline">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
