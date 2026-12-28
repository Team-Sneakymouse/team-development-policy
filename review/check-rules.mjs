// Checks review/reviewer.json and the rule files it names. Usage: node review/check-rules.mjs
import fs from "node:fs";
import path from "node:path";

const FILE_LIMIT = 6 * 1024;
const TOTAL_LIMIT = 24 * 1024; // one PR can trigger every file
const root = path.join(import.meta.dirname, "..");
const problems = [];
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/** The anchors GitHub gives a page's headings. */
function anchors(file) {
  const text = read(file).replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, "");
  return new Set([...text.matchAll(/^#{1,6} (.+)$/gm)].map(([, h]) => h.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-")));
}

const manifest = JSON.parse(read("review/reviewer.json"));
if (manifest.version !== 1) problems.push("review/reviewer.json: version must be 1");
const listed = manifest.rules.map((r) => r.file);
for (const { file, when } of manifest.rules) {
  if (!/^review\/rules\/[a-z-]+\.md$/.test(file)) problems.push(`review/reviewer.json: ${file} is not review/rules/<topic>.md`);
  if (!when?.length || !when.every((g) => typeof g === "string" && g)) problems.push(`review/reviewer.json: ${file} needs a list of globs in "when"`);
}
for (const name of fs.readdirSync(path.join(root, "review/rules")))
  if (!listed.includes(`review/rules/${name}`)) problems.push(`review/rules/${name}: not in review/reviewer.json`);

let total = 0;
const ids = new Set();
for (const file of new Set(listed)) {
  if (!fs.existsSync(path.join(root, file))) { problems.push(`${file}: missing`); continue; }
  const text = read(file), size = Buffer.byteLength(text), topic = path.basename(file, ".md");
  total += size;
  if (size > FILE_LIMIT) problems.push(`${file}: ${size} bytes, the limit is ${FILE_LIMIT}`);
  for (const rule of text.split(/^## /m).slice(1)) {
    const id = rule.split("\n")[0].trim();
    if (!new RegExp(`^${topic}(-[a-z0-9]+)+$`).test(id)) problems.push(`${file}: rule id "${id}" must look like ${topic}-some-name`);
    if (ids.has(id)) problems.push(`${file}: rule id "${id}" is used twice`);
    ids.add(id);
    const links = [...rule.matchAll(/\]\(([^)]*)\)/g)].map((m) => m[1]);
    if (!links.length) problems.push(`${file}: ${id} has no policy link`);
    for (const link of links) {
      const [, page, anchor] = /^\.\.\/\.\.\/(policy\/[\w-]+\.md)#(.+)$/.exec(link) ?? [];
      if (!page) problems.push(`${file}: ${id} must link to a section, ../../policy/<page>.md#<section>, not ${link}`);
      else if (!fs.existsSync(path.join(root, page)) || !anchors(page).has(anchor)) problems.push(`${file}: ${id} links to ${page}#${anchor}, which doesn't exist`);
    }
  }
}
if (total > TOTAL_LIMIT) problems.push(`review/rules: ${total} bytes together, the limit is ${TOTAL_LIMIT}`);

for (const p of problems) console.error(p);
console.log(`${ids.size} rules in ${listed.length} files, ${total} bytes: ${problems.length ? `${problems.length} problem(s)` : "ok"}`);
process.exitCode = problems.length ? 1 : 0;
