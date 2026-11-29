import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const html = read("index.html");
const js = read("app.js");
const courses = read("data/courses.js");
const required = ["index.html","styles.css","app.js","data/courses.js","data/playlists.js","assets/favicon.svg","privacy.html","safeguarding.html","terms.html","manifest.webmanifest","sw.js","404.html","sitemap.xml"];
const errors = [];
for (const file of required) if (!existsSync(new URL(file, root))) errors.push(`Missing ${file}`);

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicateIds = ids.filter((id,index) => ids.indexOf(id) !== index);
if (duplicateIds.length) errors.push(`Duplicate IDs: ${[...new Set(duplicateIds)].join(", ")}`);

for (const target of [...html.matchAll(/href="#([^"]+)"/g)].map(match => match[1])) {
  if (!ids.includes(target)) errors.push(`Missing anchor target #${target}`);
}
for (const tag of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
  if (!/rel="[^"]*noopener/.test(tag[0])) errors.push(`Unsafe external link: ${tag[0].slice(0,90)}`);
}
if (!/window\.NOS_COURSES\s*=\s*\[/.test(courses)) errors.push("Course dataset is not exposed");
const courseCount = (courses.match(/\{id:/g) || []).length;
if (courseCount < 25) errors.push(`Expected at least 25 pathways, found ${courseCount}`);
const playlists = read("data/playlists.js");
const playlistCount = (playlists.match(/\{"g":/g) || []).length;
if (!/window\.NOS_PLAYLISTS\s*=\s*\[/.test(playlists)) errors.push("Playlist dataset is not exposed");
if (playlistCount < 400) errors.push(`Expected the full playlist catalogue, found ${playlistCount}`);
if (!html.includes('id="founder"')) errors.push("Founder section is missing");
if (!html.includes('id="library"')) errors.push("Video library section is missing");
if (!/const quiz = \[/.test(js)) errors.push("Quiz data is missing");
if (/classList\.add\([^\n]*:\s*""/.test(js)) errors.push("Quiz may add an empty DOM token");
if (!html.includes("Nepal Online University") || !html.includes("not an accredited university")) errors.push("Accreditation boundary is missing");
if (!html.includes("parichya-exam-nepal")) errors.push("Exam Nepal handoff is missing");
if (/biggest|largest|only digital library/i.test(html)) errors.push("Unverified superlative found");

if (errors.length) {
  console.error(errors.map(error => `FAIL: ${error}`).join("\n"));
  process.exit(1);
}
console.log(`PASS: ${required.length} required files, ${ids.length} unique IDs, ${courseCount} learning pathways, safe external links.`);
