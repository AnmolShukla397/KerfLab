const check = (ok, message) => {
  if (!ok) throw Error(message);
};
const positive = (v, label, max = 10000) => {
  check(
    Number.isFinite(v) && v >= 1 && v <= max,
    label + " must be between 1 and " + max + " mm.",
  );
  return v;
};
export function validate(input) {
  check(input && typeof input === "object", "Provide a cutting job.");
  const s = input.stock;
  check(
    s && Number.isInteger(s.quantity) && s.quantity >= 1 && s.quantity <= 10,
    "Stock quantity must be 1–10 sheets.",
  );
  const stock = {
    width: positive(s.width, "Sheet width"),
    height: positive(s.height, "Sheet height"),
    quantity: s.quantity,
  };
  check(
    Number.isFinite(input.kerf) && input.kerf >= 0 && input.kerf <= 20,
    "Kerf must be 0–20 mm.",
  );
  check(
    Array.isArray(input.parts) &&
      input.parts.length > 0 &&
      input.parts.length <= 30,
    "Add 1–30 part types.",
  );
  const ids = new Set();
  let count = 0;
  const parts = input.parts.map((p) => {
    check(
      typeof p.name === "string" &&
        p.name.trim().length > 0 &&
        p.name.length <= 60,
      "Each part needs a name of up to 60 characters.",
    );
    check(
      typeof p.id === "string" &&
        /^[a-zA-Z0-9_-]{1,50}$/.test(p.id) &&
        !ids.has(p.id),
      "Each part needs a unique simple ID.",
    );
    ids.add(p.id);
    check(
      Number.isInteger(p.quantity) && p.quantity >= 1 && p.quantity <= 80,
      "Part quantity must be 1–80.",
    );
    count += p.quantity;
    check(typeof p.rotate === "boolean", "Rotation must be true or false.");
    return {
      id: p.id,
      name: p.name.trim(),
      width: positive(p.width, "Part width"),
      height: positive(p.height, "Part height"),
      quantity: p.quantity,
      rotate: p.rotate,
    };
  });
  check(count <= 80, "At most 80 individual parts per job.");
  return { stock, kerf: input.kerf, parts };
}
function pack(input, order) {
  const { stock, kerf } = input,
    sheets = [],
    unplaced = [];
  const pieces = input.parts
    .flatMap((p, index) =>
      Array.from({ length: p.quantity }, (_, i) => ({
        ...p,
        index,
        key: p.id + "-" + (i + 1),
      })),
    )
    .sort((a, b) =>
      order === "area"
        ? b.width * b.height - a.width * a.height
        : Math.max(b.width, b.height) - Math.max(a.width, a.height) ||
          b.width * b.height - a.width * a.height,
    );
  for (const p of pieces) {
    let best = null;
    const search = () => {
      for (let si = 0; si < sheets.length; si++)
        for (let fi = 0; fi < sheets[si].free.length; fi++) {
          const f = sheets[si].free[fi];
          for (const rotated of p.rotate && p.width !== p.height
            ? [false, true]
            : [false]) {
            const w = rotated ? p.height : p.width,
              h = rotated ? p.width : p.height;
            if (w <= f.w + 1e-8 && h <= f.h + 1e-8) {
              const score = f.w * f.h - w * h;
              if (!best || score < best.score)
                best = { si, fi, f, w, h, rotated, score };
            }
          }
        }
    };
    search();
    if (
      !best &&
      sheets.length < stock.quantity &&
      ((p.width <= stock.width && p.height <= stock.height) ||
        (p.rotate && p.height <= stock.width && p.width <= stock.height))
    ) {
      sheets.push({
        index: sheets.length,
        placements: [],
        free: [{ x: 0, y: 0, w: stock.width, h: stock.height }],
        cuts: [],
      });
      search();
    }
    if (!best) {
      unplaced.push({
        key: p.key,
        name: p.name,
        width: p.width,
        height: p.height,
        reason: "No guillotine-fit space within available stock.",
      });
      continue;
    }
    const { si, fi, f, w, h, rotated } = best,
      sheet = sheets[si];
    sheet.free.splice(fi, 1);
    sheet.placements.push({
      key: p.key,
      id: p.id,
      name: p.name,
      x: f.x,
      y: f.y,
      width: w,
      height: h,
      rotated,
      index: p.index,
    });
    const right = f.w - w - kerf,
      lower = f.h - h - kerf;
    if (f.w > w + 1e-8) {
      sheet.cuts.push({ x1: f.x + w, y1: f.y, x2: f.x + w, y2: f.y + f.h });
      if (right > 1e-8)
        sheet.free.push({ x: f.x + w + kerf, y: f.y, w: right, h: f.h });
    }
    if (f.h > h + 1e-8) {
      sheet.cuts.push({ x1: f.x, y1: f.y + h, x2: f.x + w, y2: f.y + h });
      if (lower > 1e-8)
        sheet.free.push({ x: f.x, y: f.y + h + kerf, w, h: lower });
    }
  }
  return { sheets, unplaced, order };
}
export function plan(value) {
  const input = validate(value),
    attempts = ["area", "long-edge"].map((o) => pack(input, o));
  attempts.sort(
    (a, b) =>
      a.unplaced.length - b.unplaced.length ||
      a.sheets.length - b.sheets.length,
  );
  const r = attempts[0],
    usedArea = r.sheets.reduce(
      (sum, s) =>
        sum + s.placements.reduce((n, p) => n + p.width * p.height, 0),
      0,
    ),
    sheetArea = input.stock.width * input.stock.height * r.sheets.length;
  return {
    ...r,
    input,
    method: "Two-order best-fit guillotine heuristic",
    placed: r.sheets.reduce((n, s) => n + s.placements.length, 0),
    requested: input.parts.reduce((n, p) => n + p.quantity, 0),
    usedArea,
    sheetArea,
    utilization: sheetArea ? (usedArea / sheetArea) * 100 : 0,
    remainderArea: sheetArea - usedArea,
  };
}
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function svg(report, index = 0) {
  const sheet = report.sheets[index];
  check(sheet, "No sheet at that index.");
  const { width: w, height: h } = report.input.stock;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img"><title>Sheet ${index + 1}: ${w} by ${h} mm, kerf ${report.input.kerf} mm</title><rect width="${w}" height="${h}" fill="#eee5ce" stroke="#453b2c"/>${sheet.placements.map((p) => `<g><rect x="${p.x}" y="${p.y}" width="${p.width}" height="${p.height}" fill="#c99252" stroke="#4d3c23" stroke-width="${Math.max(w, h) / 600}"/><text x="${p.x + 4}" y="${p.y + Math.min(p.height / 2, 24)}" font-family="sans-serif" font-size="${Math.min(20, p.height / 3, (p.width / Math.max(p.key.length, 1)) * 1.2)}" fill="#171a14">${escape(p.key)}</text></g>`).join("")}</svg>`;
}
export function labels(report) {
  const cell = (v) =>
    '"' +
    String(v)
      .replace(/^(\s*[=+@\-\t\r])/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return [
    [
      "Sheet",
      "Part",
      "Name",
      "X mm",
      "Y mm",
      "Width mm",
      "Height mm",
      "Rotated",
    ],
    ...report.sheets.flatMap((s) =>
      s.placements.map((p) => [
        s.index + 1,
        p.key,
        p.name,
        p.x,
        p.y,
        p.width,
        p.height,
        p.rotated,
      ]),
    ),
  ]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
export const sample = () => ({
  stock: { width: 1220, height: 2440, quantity: 2 },
  kerf: 3,
  parts: [
    {
      id: "side",
      name: "Cabinet side",
      width: 540,
      height: 900,
      quantity: 4,
      rotate: false,
    },
    {
      id: "shelf",
      name: "Shelf",
      width: 500,
      height: 520,
      quantity: 4,
      rotate: true,
    },
    {
      id: "rail",
      name: "Top rail",
      width: 1100,
      height: 100,
      quantity: 2,
      rotate: true,
    },
  ],
});
