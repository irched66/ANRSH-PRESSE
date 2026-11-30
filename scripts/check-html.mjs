import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

for (const file of ["index.html", "editor.html"]) {
  const html = fs.readFileSync(file, "utf8");
  const scripts = html.split("<script>").slice(1).map(part => part.split("</script>")[0]);
  assert.ok(scripts.length > 0, `${file}: no inline scripts found`);
  for (const [index, source] of scripts.entries()) {
    new vm.Script(source, { filename: `${file}:inline-script-${index + 1}` });
  }
}
console.log("HTML inline JavaScript syntax: OK");
