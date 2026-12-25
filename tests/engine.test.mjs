import test from "node:test";
import assert from "node:assert/strict";
import { plan, sample, svg, labels } from "../lib/engine.mjs";
const job = (
  parts,
  kerf = 3,
  stock = { width: 100, height: 100, quantity: 1 },
) => ({
  stock,
  kerf,
  parts: parts.map((p, i) => ({
    id: "p" + i,
    name: "Part " + i,
    quantity: 1,
    rotate: false,
    ...p,
  })),
});
function geometry(r) {
  for (const s of r.sheets) {
    for (const p of s.placements) {
      assert(p.x >= 0 && p.y >= 0);
      assert(p.x + p.width <= r.input.stock.width + 1e-7);
      assert(p.y + p.height <= r.input.stock.height + 1e-7);
    }
    for (let i = 0; i < s.placements.length; i++)
      for (let j = i + 1; j < s.placements.length; j++) {
        const a = s.placements[i],
          b = s.placements[j],
          k = r.input.kerf;
        assert(
          a.x + a.width + k <= b.x + 1e-7 ||
            b.x + b.width + k <= a.x + 1e-7 ||
            a.y + a.height + k <= b.y + 1e-7 ||
            b.y + b.height + k <= a.y + 1e-7,
          "Overlap or missing kerf",
        );
      }
    assert(s.free.every((f) => f.w > 0 && f.h > 0));
  }
}
test("sample places requested pieces with honest area totals", () => {
  const r = plan(sample());
  geometry(r);
  assert.equal(r.placed + r.unplaced.length, r.requested);
  assert.equal(r.usedArea + r.remainderArea, r.sheetArea);
  assert(r.utilization <= 100);
});
test("exact full sheet fit needs no kerf at the outer boundary", () => {
  const r = plan(job([{ width: 100, height: 100 }]));
  assert.equal(r.placed, 1);
  assert.equal(r.utilization, 100);
  assert.equal(r.sheets[0].cuts.length, 0);
});
test("kerf prevents two nominal half-width pieces from fitting", () => {
  assert.equal(
    plan(job([{ width: 50, height: 100, quantity: 2 }], 0)).placed,
    2,
  );
  assert.equal(
    plan(job([{ width: 50, height: 100, quantity: 2 }], 3)).placed,
    1,
  );
});
test("rotation is honored per part", () => {
  assert.equal(
    plan(
      job([{ width: 110, height: 50 }], 3, {
        width: 60,
        height: 120,
        quantity: 1,
      }),
    ).placed,
    0,
  );
  const r = plan(
    job([{ width: 110, height: 50, rotate: true }], 3, {
      width: 60,
      height: 120,
      quantity: 1,
    }),
  );
  assert.equal(r.placed, 1);
  assert(r.sheets[0].placements[0].rotated);
});
test("stock quantity is a hard limit and unplaced parts retain labels", () => {
  const r = plan(
    job([{ width: 100, height: 100, quantity: 3 }], 3, {
      width: 100,
      height: 100,
      quantity: 2,
    }),
  );
  assert.equal(r.sheets.length, 2);
  assert.equal(r.unplaced[0].key, "p0-3");
});
test("zero fits produces no invented utilization", () => {
  const r = plan(job([{ width: 101, height: 101 }]));
  assert.equal(r.utilization, 0);
  assert.equal(r.sheets.length, 0);
  assert.throws(() => svg(r));
});
test("fractional kerf and repeated runs are deterministic", () => {
  const input = sample();
  input.kerf = 2.7;
  const a = plan(input),
    b = plan(input);
  geometry(a);
  assert.deepEqual(a, b);
});
test("rejects invalid dimensions, quantities, duplicates and large jobs", () => {
  for (const mutate of [
    (v) => (v.stock.width = 0),
    (v) => (v.kerf = -1),
    (v) => (v.parts[0].quantity = 81),
    (v) => (v.parts[0].rotate = "yes"),
    (v) => (v.stock.quantity = 11),
    (v) => (v.parts[1].id = v.parts[0].id),
  ]) {
    const v = sample();
    mutate(v);
    assert.throws(() => plan(v));
  }
});
test("SVG escapes labels and CSV is spreadsheet-safe", () => {
  const r = plan(job([{ width: 40, height: 40, name: '=SUM("a") <x>&' }]));
  assert(svg(r).includes("p0-1"));
  assert(!svg(r).includes("<x>"));
  assert(labels(r).includes("'=SUM"));
  assert(labels(r).includes('""a""'));
});
test("100 deterministic generated jobs have no overlaps or out-of-bounds parts", () => {
  let seed = 13;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (let i = 0; i < 100; i++) {
    const parts = Array.from({ length: 8 }, () => ({
      width: 10 + Math.floor(rand() * 110),
      height: 10 + Math.floor(rand() * 110),
      quantity: 1 + Math.floor(rand() * 4),
      rotate: rand() > 0.5,
    }));
    const r = plan(
      job(parts, Math.floor(rand() * 5), {
        width: 150,
        height: 200,
        quantity: 4,
      }),
    );
    geometry(r);
    assert.equal(r.placed + r.unplaced.length, r.requested);
    assert(r.utilization >= 0 && r.utilization <= 100);
  }
});
