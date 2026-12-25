// Prepares the PDFs in ./catalogues for the website. Run: npm run catalogues
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const LOCKED = true; // true: visitors need a password
const ITERATIONS = 600000;

const pdfs = readdirSync("catalogues").filter((f) => f.toLowerCase().endsWith(".pdf")).sort((a, b) => b.startsWith("Complete") - a.startsWith("Complete") || a.localeCompare(b));
if (!pdfs.length) {
  console.log("Put your PDF files in the 'catalogues' folder, then run this again.");
  process.exit(1);
}

// Each catalogue's password is kept in catalogues/passwords.json (never uploaded).
const titleOf = (file) => file.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim();
const passwords = LOCKED ? JSON.parse(readFileSync("catalogues/passwords.json", "utf8")) : {};
const missing = LOCKED ? pdfs.map(titleOf).filter((t) => !passwords[t]) : [];
if (missing.length) {
  console.log("Add a password to catalogues/passwords.json for:", missing.join(", "), "- nothing was changed.");
  process.exit(1);
}

async function encrypt(data, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  return Buffer.concat([salt, iv, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data))]);
}

rmSync("public/catalogues", { recursive: true, force: true });
mkdirSync("public/catalogues", { recursive: true });
const list = [];
for (const [i, file] of pdfs.entries()) {
  const title = titleOf(file);
  const name = `catalogue-${i + 1}.bin`;
  const data = readFileSync(`catalogues/${file}`);
  writeFileSync(`public/catalogues/${name}`, LOCKED ? await encrypt(data, passwords[title]) : data);
  list.push({ title, file: `/catalogues/${name}`, locked: LOCKED });
  console.log("Ready:", title);
}
writeFileSync("src/data/catalogues.json", JSON.stringify(list, null, 2) + "\n");
console.log("Done. Commit public/catalogues and src/data/catalogues.json, then push.");
