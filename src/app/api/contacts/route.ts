import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { mockContacts } from "@/lib/mock-data";

// ============================================================
// /api/contacts — Customer details storage & fetching
// GET    → list contacts (from Supabase `contacts` table)
// POST   → save a contact (from search / enrichment / manual)
// PATCH  → update status/tags/notes
// DELETE → remove
// ============================================================

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = (searchParams.get("q") || "").toLowerCase();
  const page = parseInt(searchParams.get("page") || "1");
  const perPage = parseInt(searchParams.get("per_page") || "50");

  const supabase = getServerSupabase();
  if (supabase) {
    let query = supabase.from("contacts").select("*", { count: "exact" }).order("created_at", { ascending: false });
    if (status) query = query.eq("status", status);
    if (q) query = query.or(`full_name.ilike.%${q}%,title.ilike.%${q}%,company_name.ilike.%${q}%,email.ilike.%${q}%`);
    const from = (page - 1) * perPage;
    const { data, count, error } = await query.range(from, from + perPage - 1);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ contacts: data, total: count, _source: "supabase" });
  }
  let filtered = mockContacts;
  if (status) filtered = filtered.filter((c) => c.status === status);
  if (q) filtered = filtered.filter((c) => [c.full_name, c.title, c.company_name, c.email].join(" ").toLowerCase().includes(q));
  return NextResponse.json({ contacts: filtered, total: filtered.length, _source: "mock" });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getServerSupabase();
  if (supabase) {
    // Upsert by apollo_id to avoid duplicates
    const payload = {
      apollo_id: body.apollo_id || body.id || null,
      first_name: body.first_name,
      last_name: body.last_name,
      title: body.title,
      seniority: body.seniority,
      department: body.department,
      email: body.email,
      email_status: body.email_status || "guessed",
      phone: body.phone,
      linkedin_url: body.linkedin_url,
      location: body.location,
      city: body.city,
      country: body.country,
      company_name: body.company_name,
      company_domain: body.company_domain,
      industry: body.industry,
      status: body.status || "saved",
      source: body.source || "apollo_search",
      tags: body.tags || [],
      notes: body.notes,
      raw: body.raw || {},
    };
    const { data, error } = await supabase
      .from("contacts")
      .upsert(payload, { onConflict: "apollo_id" })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ contact: data, _source: "supabase" }, { status: 201 });
  }
  // Mock mode: echo back with generated id
  return NextResponse.json(
    { contact: { ...body, id: `mock_${Date.now()}`, created_at: new Date().toISOString() }, _source: "mock" },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const supabase = getServerSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("contacts")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ contact: data, _source: "supabase" });
  }
  return NextResponse.json({ contact: { id, ...updates }, _source: "mock" });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const supabase = getServerSupabase();
  if (supabase) {
    const { error } = await supabase.from("contacts").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
