import fs from "node:fs/promises";
import { plan, svg } from "./lib/engine.mjs";
try {
  const [input, output] = process.argv.slice(2);
  if (!input) throw Error("Usage: node cli.mjs INPUT.json [SHEET.svg]");
  const r = plan(JSON.parse(await fs.readFile(input, "utf8")));
  if (output) await fs.writeFile(output, svg(r));
  console.log(JSON.stringify(r, null, 2));
  process.exitCode = r.unplaced.length ? 2 : 0;
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
