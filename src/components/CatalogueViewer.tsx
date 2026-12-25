import { useEffect, useRef, useState } from "react";
import { u } from "@/data/url";
import { site } from "@/data/site";

type Item = { title: string; file: string; locked: boolean };
const ITERATIONS = 600000; // must match scripts/catalogues.mjs

async function decrypt(data: ArrayBuffer, password: string) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.trim()), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: data.slice(0, 16), iterations: ITERATIONS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(16, 28) }, key, data.slice(28));
}

/** Draws each page as a picture: no PDF toolbar, so no download or print button. */
function Pages({ data }: { data: ArrayBuffer }) {
  const box = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Loading pages…");
  useEffect(() => {
    let stopped = false;
    let cleanup = () => {};
    (async () => {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = (await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")).default;
      const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) });
      const pdf = await task.promise;
      const el = box.current;
      if (stopped || !el) return;
      el.replaceChildren();
      const first = (await pdf.getPage(1)).getViewport({ scale: 1 });
      // Pages are drawn only as they come near the screen.
      const seen = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          seen.unobserve(entry.target);
          const canvas = entry.target as HTMLCanvasElement;
          pdf.getPage(Number(canvas.dataset.page)).then((page) => {
            const width = Math.min(1600, el.clientWidth * Math.min(2, window.devicePixelRatio || 1));
            const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            canvas.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
            page.render({ canvas, viewport });
          });
        }
      }, { rootMargin: "600px 0px" });
      for (let n = 1; n <= pdf.numPages; n++) {
        const canvas = document.createElement("canvas");
        canvas.dataset.page = String(n);
        canvas.className = "block w-full rounded-lg bg-white shadow-lg";
        canvas.style.aspectRatio = `${first.width} / ${first.height}`;
        canvas.setAttribute("aria-label", `Page ${n} of ${pdf.numPages}`);
        el.appendChild(canvas);
        seen.observe(canvas);
      }
      setStatus("");
      cleanup = () => {
        seen.disconnect();
        task.destroy();
      };
    })().catch(() => setStatus("This catalogue could not be opened. Please refresh and try again."));
    return () => {
      stopped = true;
      cleanup();
    };
  }, [data]);
  return (
    <div className="no-print select-none" onContextMenu={(e) => e.preventDefault()}>
      <p className="text-sm text-muted" role="status">{status}</p>
      <div ref={box} className="mx-auto mt-4 grid max-w-4xl gap-4" />
    </div>
  );
}

export default function CatalogueViewer({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState<Item | null>(null);
  const [data, setData] = useState<ArrayBuffer | null>(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = items.some((i) => i.locked);

  async function open(item: Item) {
    if (item.locked && !password.trim()) return setMessage("Enter the password first.");
    setBusy(true);
    setMessage("");
    setData(null);
    try {
      const res = await fetch(u(item.file));
      if (!res.ok) throw new Error("missing");
      const raw = await res.arrayBuffer();
      setData(item.locked ? await decrypt(raw, password) : raw);
      setCurrent(item);
    } catch (e) {
      setMessage((e as Error).name === "OperationError" ? "That password is not correct." : "The catalogue could not be loaded. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div>
      {locked && (
        <div className="mb-6 max-w-md">
          <label className="text-sm font-medium">
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-[var(--radius-control)] border hairline bg-white px-3 py-3 text-[16px] text-[#111214]" />
          </label>
          <p className="mt-2 text-sm text-muted">
            Each catalogue has its own password. No password? <a className="font-semibold text-accent underline" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Please send me the catalogue password.")}`}>Ask us on WhatsApp</a>
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {items.map((item) => (
          <button key={item.file} type="button" disabled={busy} onClick={() => open(item)} className={`btn ${current?.file === item.file && data ? "btn-red" : "border hairline bg-surface"}`}>
            View {item.title}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm font-medium" role="alert">{busy ? "Opening…" : message}</p>
      {data && <Pages data={data} />}
    </div>
  );
}
