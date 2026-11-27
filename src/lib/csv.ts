import type { Contact, Company } from "./types";

function esc(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function contactsToCsv(contacts: Contact[]): string {
  const headers = ["id", "apollo_id", "first_name", "last_name", "full_name", "title", "seniority", "department", "email", "email_status", "phone", "linkedin_url", "location", "city", "country", "company_name", "company_domain", "industry", "status", "source", "tags", "created_at"];
  const rows = contacts.map((c) =>
    headers.map((h) => {
      const v = (c as any)[h];
      return esc(Array.isArray(v) ? v.join(";") : v);
    }).join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export function companiesToCsv(companies: Company[]): string {
  const headers = ["id", "name", "domain", "website", "industry", "size", "employee_count", "location", "city", "country", "description"];
  const rows = companies.map((c) => headers.map((h) => esc((c as any)[h])).join(","));
  return [headers.join(","), ...rows].join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
