import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = fs.readFileSync("index.html", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const scripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)];
assert.ok(scripts.length > 0, "index.html must contain application JavaScript");
for (const [index, match] of scripts.entries()) {
  new vm.Script(match[1], { filename: `index-inline-${index + 1}.js` });
}
new vm.Script(worker, { filename: "worker.js" });
assert.ok(worker.includes("INSERT INTO articles(title_ar,title_fr,title_en,body_ar,body_fr,body_en,category,status,published_at)"), "article insert must match schema.sql");
assert.ok(worker.includes("INSERT INTO breaking_news(text_ar,text_fr,text_en,is_active,approved_by)"), "breaking-news insert must match schema.sql");
assert.ok(!worker.includes("INSERT INTO articles(title,content"), "legacy article columns must not be used");
assert.ok(html.includes('name="image_files"'), "editor must expose direct image upload");
assert.ok(html.includes("id=\"todayVisits\""), "public statistics must show today's visits");
console.log("ANRSH PRESSE validation passed.");
