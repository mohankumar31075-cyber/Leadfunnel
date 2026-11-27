import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { mockContacts } from "@/lib/mock-data";

// ============================================================
// GET /api/apollo/people/search
// Mirrors Apollo.io People Search API:
//   https://docs.apollo.io/reference/people-search
//
// Query params (Apollo-compatible):
//   q, page, per_page, person_titles[], person_seniorities[],
//   q_organization_industry_tag_ids[], q_organization_num_employees[],
//   person_locations[], etc.
//
// Flow:
//   1. If APOLLO_API_KEY set → proxy to real Apollo API
//   2. Else if Supabase configured → query `contacts` table
//   3. Else → return filtered mock data
// ============================================================

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").toLowerCase();
  const page = parseInt(searchParams.get("page") || "1");
  const perPage = parseInt(searchParams.get("per_page") || "25");
  const titles = searchParams.getAll("person_titles[]").map((s) => s.toLowerCase());
  const seniorities = searchParams.getAll("person_seniorities[]").map((s) => s.toLowerCase());
  const industries = searchParams.getAll("q_organization_industry_tag_ids[]").map((s) => s.toLowerCase());
  const location = (searchParams.get("person_locations[]") || "").toLowerCase();

  // --- 1. Real Apollo API (if key present) ---
  const apolloKey = process.env.APOLLO_API_KEY;
  if (apolloKey) {
    try {
      const params = new URLSearchParams(searchParams.toString());
      const res = await fetch(
        `https://api.apollo.io/v1/people/search?api_key=${apolloKey}&${params.toString()}`,
        { headers: { "Cache-Control": "no-store" } }
      );
      const data = await res.json();
      return NextResponse.json({ ...data, _source: "apollo_live" });
    } catch (e) {
      console.error("Apollo live API failed, falling back:", e);
    }
  }

  // --- 2. Supabase ---
  const supabase = getServerSupabase();
  if (supabase) {
    let query = supabase.from("contacts").select("*", { count: "exact" }).order("created_at", { ascending: false });
    if (q) query = query.or(`full_name.ilike.%${q}%,title.ilike.%${q}%,company_name.ilike.%${q}%,email.ilike.%${q}%`);
    if (titles.length) query = query.in("title", titles);
    if (seniorities.length) query = query.in("seniority", seniorities);
    if (industries.length) query = query.in("industry", industries);
    if (location) query = query.ilike("location", `%${location}%`);
    const from = (page - 1) * perPage;
    const { data, count, error } = await query.range(from, from + perPage - 1);
    if (!error && data) {
      return NextResponse.json({
        people: data,
        pagination: { page, per_page: perPage, total_entries: count || 0, total_pages: Math.ceil((count || 0) / perPage) },
        _source: "supabase",
      });
    }
  }

  // --- 3. Mock fallback ---
  let filtered = mockContacts;
  if (q) filtered = filtered.filter((c) => [c.full_name, c.title, c.company_name, c.email].join(" ").toLowerCase().includes(q));
  if (titles.length) filtered = filtered.filter((c) => titles.some((t) => (c.title || "").toLowerCase().includes(t)));
  if (seniorities.length) filtered = filtered.filter((c) => seniorities.includes((c.seniority || "").toLowerCase()));
  if (industries.length) filtered = filtered.filter((c) => industries.includes((c.industry || "").toLowerCase()));
  if (location) filtered = filtered.filter((c) => (c.location || "").toLowerCase().includes(location));

  const total = filtered.length;
  const people = filtered.slice((page - 1) * perPage, page * perPage);
  return NextResponse.json({
    people,
    pagination: { page, per_page: perPage, total_entries: total, total_pages: Math.ceil(total / perPage) || 1 },
    _source: "mock",
  });
}
