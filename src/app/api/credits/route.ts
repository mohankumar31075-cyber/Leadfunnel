import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

// GET  → current credit balance
// POST → deduct credits (reveal email/phone, enrichment, export)
export async function GET() {
  const supabase = getServerSupabase();
  if (supabase) {
    const { data } = await supabase.from("profiles").select("credits, credits_used").limit(1).single();
    if (data) return NextResponse.json({ credits: data.credits, used: data.credits_used, _source: "supabase" });
  }
  return NextResponse.json({ credits: 87, used: 13, _source: "mock" });
}

export async function POST(req: NextRequest) {
  const { action, amount = 1, contact_id } = await req.json();
  const supabase = getServerSupabase();
  if (supabase) {
    const { data: profile } = await supabase.from("profiles").select("*").limit(1).single();
    if (profile && profile.credits < amount) {
      return NextResponse.json({ error: "Insufficient credits" }, { status: 402 });
    }
    if (profile) {
      await supabase.from("profiles").update({ credits: profile.credits - amount, credits_used: (profile.credits_used || 0) + amount }).eq("id", profile.id);
      await supabase.from("credit_transactions").insert({ user_id: profile.id, contact_id: contact_id || null, action, amount });
    }
  }
  return NextResponse.json({ ok: true, deducted: amount, action });
}
