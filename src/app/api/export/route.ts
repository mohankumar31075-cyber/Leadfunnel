import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";
import { mockContacts, mockCompanies } from "@/lib/mock-data";
import { contactsToCsv, companiesToCsv } from "@/lib/csv";

// GET /api/export?type=contacts|companies&status=saved&q=...
// Returns a downloadable CSV file.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "contacts";
  const status = searchParams.get("status");
  const q = (searchParams.get("q") || "").toLowerCase();

  let csv = "";
  let filename = "export.csv";

  if (type === "companies") {
    const supabase = getServerSupabase();
    let companies = mockCompanies;
    if (supabase) {
      const { data } = await supabase.from("companies").select("*");
      if (data) companies = data;
    }
    if (q) companies = companies.filter((c) => [c.name, c.domain, c.industry].join(" ").toLowerCase().includes(q));
    csv = companiesToCsv(companies as any);
    filename = `companies-${new Date().toISOString().slice(0, 10)}.csv`;
  } else {
    const supabase = getServerSupabase();
    let contacts: any[] = mockContacts;
    if (supabase) {
      let query = supabase.from("contacts").select("*").order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      if (q) query = query.or(`full_name.ilike.%${q}%,title.ilike.%${q}%,company_name.ilike.%${q}%`);
      const { data } = await query;
      if (data) contacts = data;
    } else {
      if (status) contacts = contacts.filter((c) => c.status === status);
      if (q) contacts = contacts.filter((c) => [c.full_name, c.title, c.company_name].join(" ").toLowerCase().includes(q));
    }
    csv = contactsToCsv(contacts as any);
    filename = `contacts-${new Date().toISOString().slice(0, 10)}.csv`;
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv;charset=utf-8;",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
