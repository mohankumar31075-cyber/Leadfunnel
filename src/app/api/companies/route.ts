import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { mockCompanies } from "@/lib/mock-data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").toLowerCase();
  const supabase = getServerSupabase();
  if (supabase) {
    let query = supabase.from("companies").select("*").order("created_at", { ascending: false });
    if (q) query = query.or(`name.ilike.%${q}%,domain.ilike.%${q}%,industry.ilike.%${q}%`);
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ companies: data, _source: "supabase" });
  }
  let filtered = mockCompanies;
  if (q) filtered = filtered.filter((c) => [c.name, c.domain, c.industry].join(" ").toLowerCase().includes(q));
  return NextResponse.json({ companies: filtered, _source: "mock" });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getServerSupabase();
  if (supabase) {
    const { data, error } = await supabase.from("companies").upsert(body, { onConflict: "domain" }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ company: data }, { status: 201 });
  }
  return NextResponse.json({ company: { ...body, id: `mock_${Date.now()}` } }, { status: 201 });
}
