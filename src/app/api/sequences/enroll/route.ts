import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

// POST /api/sequences/enroll — add contacts to a sequence
// Body: { sequence_id, contact_ids: string[] }
export async function POST(req: NextRequest) {
  const { sequence_id, contact_ids } = await req.json();
  if (!sequence_id || !contact_ids?.length) {
    return NextResponse.json({ error: "sequence_id and contact_ids required" }, { status: 400 });
  }
  const supabase = getServerSupabase();
  if (supabase) {
    const rows = contact_ids.map((contact_id: string) => ({ sequence_id, contact_id, step: 0, status: "active" }));
    const { data, error } = await supabase.from("sequence_enrollments").upsert(rows, { onConflict: "sequence_id,contact_id" }).select();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ enrollments: data, enrolled: data.length, _source: "supabase" });
  }
  // Mock mode
  return NextResponse.json({ enrolled: contact_ids.length, _source: "mock", note: "Configure Supabase to persist enrollments" });
}

// GET /api/sequences/enroll?sequence_id=... — list enrollments
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sequence_id = searchParams.get("sequence_id");
  const supabase = getServerSupabase();
  if (supabase) {
    let query = supabase.from("sequence_enrollments").select("*, contacts(full_name, title, company_name, email, status)").order("enrolled_at", { ascending: false });
    if (sequence_id) query = query.eq("sequence_id", sequence_id);
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ enrollments: data, _source: "supabase" });
  }
  return NextResponse.json({ enrollments: [], _source: "mock" });
}
