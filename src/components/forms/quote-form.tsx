import { useState } from "react";
import { site } from "@/data/site";

/** Static-site replacement for the Next.js quote form: opens WhatsApp or email. */
export function QuoteForm({ design }: { products?: unknown; initialProduct?: string; initialQty?: number; whatsapp?: string; responseTime?: string; source?: string; design?: Record<string, unknown> }) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState(String(site.moq));
  const [notes, setNotes] = useState("");
  const preview = typeof design?.preview === "string" ? design.preview : "";
  const summary = Object.entries(design ?? {})
    .filter(([k, v]) => k !== "preview" && (typeof v === "string" || typeof v === "number") && v !== "")
    .map(([k, v]) => `${k}: ${v}`);
  const text = [`Name: ${name}`, `Quantity: ${qty}`, `Notes: ${notes}`, "", "My design:", ...summary].join("\n");
  const field = "mt-1.5 w-full rounded-[var(--radius-control)] border hairline bg-white px-3 py-3 text-[16px] text-[#111214]";
  return (
    <div className="grid gap-4">
      <label className="text-sm font-medium">Name<input className={field} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="text-sm font-medium">Quantity (minimum {site.moq})<input className={field} type="number" min={site.moq} value={qty} onChange={(e) => setQty(e.target.value)} /></label>
      <label className="text-sm font-medium">Notes<textarea className={field} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      {preview && (
        <a href={preview} download="my-design.webp" className="text-sm font-semibold text-accent underline">Download your design image, then attach it to your message</a>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <a className="btn btn-red" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">Send by WhatsApp</a>
        <a className="btn border hairline" href={`mailto:${site.email},${site.salesEmail}?subject=${encodeURIComponent("Design enquiry")}&body=${encodeURIComponent(text)}`}>Send by email app</a>
        <a className="btn border hairline" href={`https://mail.google.com/mail/?view=cm&fs=1&to=${site.email},${site.salesEmail}&su=${encodeURIComponent("Design enquiry")}&body=${encodeURIComponent(text)}`} target="_blank" rel="noopener">Send by Gmail</a>
      </div>
    </div>
  );
}
