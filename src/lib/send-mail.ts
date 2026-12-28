import { site } from "@/data/site";

/** Emails a form submission to the company inbox through FormSubmit (the site is static, with no server). */
export async function sendMail(subject: string, fields: Record<string, string>) {
  const res = await fetch(`https://formsubmit.co/ajax/${site.email}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ ...fields, email: fields.Email, _subject: subject, _template: "table" }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || String(data?.success) !== "true") throw new Error("Email not sent");
}
