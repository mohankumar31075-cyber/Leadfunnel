import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { mockCompanies } from "@/lib/mock-data";

// GET /api/apollo/organizations/search — mirrors Apollo Organization Search
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").toLowerCase();
  const page = parseInt(searchParams.get("page") || "1");
  const perPage = parseInt(searchParams.get("per_page") || "25");

  const apolloKey = process.env.APOLLO_API_KEY;
  if (apolloKey) {
    try {
      const res = await fetch(
        `https://api.apollo.io/v1/organizations/search?api_key=${apolloKey}&${searchParams.toString()}`,
        { headers: { "Cache-Control": "no-store" } }
      );
      const data = await res.json();
      return NextResponse.json({ ...data, _source: "apollo_live" });
    } catch (e) {
      console.error("Apollo org search failed:", e);
    }
  }

  const supabase = getServerSupabase();
  if (supabase) {
    let query = supabase.from("companies").select("*", { count: "exact" }).order("created_at", { ascending: false });
    if (q) query = query.or(`name.ilike.%${q}%,domain.ilike.%${q}%,industry.ilike.%${q}%`);
    const from = (page - 1) * perPage;
    const { data, count, error } = await query.range(from, from + perPage - 1);
    if (!error && data) {
      return NextResponse.json({
        organizations: data,
        pagination: { page, per_page: perPage, total_entries: count || 0, total_pages: Math.ceil((count || 0) / perPage) },
        _source: "supabase",
      });
    }
  }

  let filtered = mockCompanies;
  if (q) filtered = filtered.filter((c) => [c.name, c.domain, c.industry].join(" ").toLowerCase().includes(q));
  const total = filtered.length;
  return NextResponse.json({
    organizations: filtered.slice((page - 1) * perPage, page * perPage),
    pagination: { page, per_page: perPage, total_entries: total, total_pages: Math.ceil(total / perPage) || 1 },
    _source: "mock",
  });
}
