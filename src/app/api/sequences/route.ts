import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

const mockSequences = [
  { id: "s1", name: "Q1 Outreach — Fintech CXOs", status: "active", steps: [{ type: "email", subject: "Quick idea for {{company}}", body: "Hi {{first_name}}...", delay_days: 0 }, { type: "email", subject: "Bumping this up", body: "Just following up...", delay_days: 3 }], created_at: new Date().toISOString() },
  { id: "s2", name: "Product-Led Follow-up", status: "draft", steps: [{ type: "email", subject: "Saw your post on LinkedIn", body: "Great insights...", delay_days: 0 }], created_at: new Date().toISOString() },
];

export async function GET() {
  const supabase = getServerSupabase();
  if (supabase) {
    const { data, error } = await supabase.from("sequences").select("*").order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ sequences: data, _source: "supabase" });
  }
  return NextResponse.json({ sequences: mockSequences, _source: "mock" });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getServerSupabase();
  if (supabase) {
    const { data, error } = await supabase.from("sequences").insert(body).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ sequence: data }, { status: 201 });
  }
  return NextResponse.json({ sequence: { ...body, id: `mock_${Date.now()}` } }, { status: 201 });
}
