import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

// POST /api/sequences/send — simulate sending the next step to enrolled contacts
// Body: { sequence_id }
// In production, this would call an email provider (Resend/SendGrid/Apollo sequences API).
// Here it renders step templates with contact data, logs to email_logs, and advances steps.
export async function POST(req: NextRequest) {
  const { sequence_id } = await req.json();
  if (!sequence_id) return NextResponse.json({ error: "sequence_id required" }, { status: 400 });

  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({
      sent: 0,
      _source: "mock",
      note: "Configure Supabase + email provider (Resend/SendGrid) to send real emails. Mock mode: no emails sent.",
      preview: "Hi {{first_name}}, ... (template rendered per contact in live mode)",
    });
  }

  const { data: seq } = await supabase.from("sequences").select("*").eq("id", sequence_id).single();
  if (!seq) return NextResponse.json({ error: "Sequence not found" }, { status: 404 });

  const { data: enrollments } = await supabase.from("sequence_enrollments").select("*, contacts(*)").eq("sequence_id", sequence_id).eq("status", "active");
  if (!enrollments?.length) return NextResponse.json({ sent: 0, message: "No active enrollments" });

  const steps = (seq.steps as any[]) || [];
  let sent = 0;
  const logs = [];

  for (const en of enrollments) {
    const contact = en.contacts as any;
    const stepIdx = en.step || 0;
    const step = steps[stepIdx];
    if (!step) {
      await supabase.from("sequence_enrollments").update({ status: "completed" }).eq("id", en.id);
      continue;
    }
    // Render template variables
    const render = (s: string) =>
      s.replace(/\{\{first_name\}\}/g, contact?.first_name || "there")
       .replace(/\{\{last_name\}\}/g, contact?.last_name || "")
       .replace(/\{\{company\}\}/g, contact?.company_name || "your company")
       .replace(/\{\{title\}\}/g, contact?.title || "");

    const subject = render(step.subject || "Hello");
    const body = render(step.body || "");

    // Log the send (email_logs table — see supabase/schema.sql)
    logs.push({ enrollment_id: en.id, contact_id: contact?.id, sequence_id, step: stepIdx, subject, body, status: "sent" });

    // TODO: call real provider here, e.g.:
    // await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, body: JSON.stringify({ from: "you@company.com", to: contact.email, subject, html: body }) });

    await supabase.from("sequence_enrollments").update({ step: stepIdx + 1, last_contacted_at: new Date().toISOString() }).eq("id", en.id);
    if (contact?.id) {
      await supabase.from("contacts").update({ status: "contacted" }).eq("id", contact.id);
    }
    sent++;
  }

  // Persist logs if table exists (ignore error if not migrated yet)
  if (logs.length) await supabase.from("email_logs").insert(logs);

  return NextResponse.json({ sent, total: enrollments.length, _source: "supabase", note: "Emails logged. Wire RESEND_API_KEY to send for real." });
}
