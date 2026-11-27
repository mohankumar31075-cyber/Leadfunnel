import { NextRequest, NextResponse } from "next/server";
import { mockCompanies } from "@/lib/mock-data";

// POST /api/apollo/organizations/enrich — Apollo Organization Enrichment
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { domain, domains } = body;
  const target = (domain || (domains && domains[0]) || "").toLowerCase();

  const apolloKey = process.env.APOLLO_API_KEY;
  if (apolloKey) {
    try {
      const res = await fetch(`https://api.apollo.io/v1/organizations/enrich?api_key=${apolloKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return NextResponse.json({ ...data, _source: "apollo_live" });
    } catch (e) {
      console.error("Apollo org enrich failed:", e);
    }
  }

  const match = mockCompanies.find((c) => c.domain === target) || mockCompanies[0];
  return NextResponse.json({
    organization: {
      id: match.id,
      name: match.name,
      primary_domain: match.domain,
      website_url: match.website,
      industry: match.industry,
      estimated_num_employees: match.employee_count,
      city: match.city,
      country: match.country,
      linkedin_url: match.linkedin_url,
      short_description: match.description,
      technologies: match.tech_stack,
    },
    _source: "mock_enrichment",
  });
}
