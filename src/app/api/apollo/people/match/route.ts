import { NextRequest, NextResponse } from "next/server";
import { mockContacts } from "@/lib/mock-data";

// POST /api/apollo/people/match — Apollo People Enrichment
// Body: { first_name, last_name, domain } or { linkedin_url } or { email }
// Mirrors: https://docs.apollo.io/reference/people-match
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { first_name, last_name, domain, linkedin_url, email } = body;

  const apolloKey = process.env.APOLLO_API_KEY;
  if (apolloKey) {
    try {
      const res = await fetch(`https://api.apollo.io/v1/people/match?api_key=${apolloKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      return NextResponse.json({ ...data, _source: "apollo_live" });
    } catch (e) {
      console.error("Apollo match failed:", e);
    }
  }

  // Mock enrichment: find best match
  const needle = [first_name, last_name, domain, linkedin_url, email].filter(Boolean).join(" ").toLowerCase();
  const match = mockContacts.find((c) =>
    needle && [c.first_name, c.last_name, c.company_domain, c.linkedin_url, c.email].join(" ").toLowerCase().includes(needle.split(" ")[0] || "")
  ) || mockContacts[0];

  return NextResponse.json({
    person: {
      id: match.apollo_id,
      first_name: match.first_name,
      last_name: match.last_name,
      name: match.full_name,
      title: match.title,
      email: match.email,
      email_status: match.email_status,
      phone_numbers: [{ raw_number: match.phone, type: "mobile" }],
      linkedin_url: match.linkedin_url,
      organization: { name: match.company_name, primary_domain: match.company_domain, industry: match.industry },
      city: match.city,
      country: match.country,
    },
    _source: "mock_enrichment",
  });
}
