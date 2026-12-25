import { string, demand } from "./server/core.mjs";
import { plan, sample } from "./lib/engine.mjs";
const run = (input) => {
  try {
    const report = plan(input);
    return { input: report.input, report };
  } catch (e) {
    demand(false, e.message);
  }
};
export default {
  id: "kerflab",
  kind: "cut-job",
  validate(d) {
    return {
      title: string(d.title, "Job name", 100),
      ...run(d.input),
      note: "",
      requests: [],
    };
  },
  act(r, d) {
    const n = structuredClone(r);
    if (d.action === "plan") Object.assign(n, run(d.input));
    else if (d.action === "note")
      n.note = string(d.note, "Workshop note", 3000, false);
    else demand(false, "Unknown job action.");
    return n;
  },
  columns: [
    { label: "Job", value: (r) => r.title },
    { label: "Placed", value: (r) => r.report.placed },
    { label: "Requested", value: (r) => r.report.requested },
    { label: "Sheets used", value: (r) => r.report.sheets.length },
    { label: "Utilization %", value: (r) => r.report.utilization.toFixed(1) },
  ],
  samples() {
    return [
      {
        title: "Cabinet workshop · example",
        ...run(sample()),
        note: "Illustrative cabinet dimensions. Verify stock, grain and all machine clearances before cutting.",
        requests: [],
      },
    ];
  },
};
