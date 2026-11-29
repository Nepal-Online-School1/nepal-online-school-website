import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const html = read("index.html");
const courses = read("courses.js");
const required = ["index.html","styles.css","app.js","courses.js","assets/logo.png","assets/favicon.png","assets/hero-classroom.jpg","assets/nabin-portrait.jpg","privacy.html","safeguarding.html","terms.html","manifest.webmanifest","404.html","sitemap.xml"];
const errors = [];
for (const file of required) if (!existsSync(new URL(file, root))) errors.push(`Missing ${file}`);

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicateIds.length) errors.push(`Duplicate IDs: ${[...new Set(duplicateIds)].join(", ")}`);

for (const target of [...html.matchAll(/href="#([^"]+)"/g)].map(match => match[1])) {
  if (!ids.includes(target)) errors.push(`Missing anchor target #${target}`);
}
for (const tag of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
  if (!/rel="[^"]*noopener/.test(tag[0])) errors.push(`Unsafe external link: ${tag[0].slice(0, 90)}`);
}
for (const src of [...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map(match => match[1])) {
  if (!existsSync(new URL(src, root))) errors.push(`Missing asset ${src}`);
}
if (!/window\.NOS_COURSES\s*=\s*\[/.test(courses)) errors.push("Course dataset is not exposed");
const courseCount = (courses.match(/\["/g) || []).length;
if (courseCount < 400) errors.push(`Expected the full course catalogue, found ${courseCount}`);
for (const id of ["founder", "mission", "story", "library", "faq", "involve", "groups"]) {
  if (!ids.includes(id)) errors.push(`Missing section #${id}`);
}
if (!html.includes("assets/logo.png")) errors.push("Logo is not used");
if (!html.includes("assets/nabin-portrait.jpg")) errors.push("Founder portrait is not used");

if (errors.length) {
  console.error(errors.map(error => `- ${error}`).join("\n"));
  process.exit(1);
}
console.log(`Site checks passed (${ids.length} IDs, ${courseCount} courses).`);
