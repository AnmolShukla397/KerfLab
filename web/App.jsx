import React, { useState, useMemo, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Root, Dialog, Field, Empty, Footer } from "./Kit.jsx";
import {
  Shell,
  PublicNav,
  Note,
  Remove,
  jsonDownload,
  readText,
  RecordPicker,
} from "./Common.jsx";
import { download } from "./UI.jsx";
import { plan, sample, svg, labels } from "../lib/engine.mjs";
import "./base.css";
import "./shared.css";
import "./style.css";
const CutScene = lazy(() => import("./Scene.jsx"));
const config = {
  id: "kerflab",
  name: "KerfLab",
  workspace: "Cutting room",
  tagline: "Make room for the cut.",
  signupTitle: "A place for your next build.",
  loginTitle: "Back to the cutting room.",
  saved: "Cutting job saved.",
  source: "https://link.springer.com/article/10.1186/2251-712X-8-21",
  dataNote:
    "All dimensions are millimetres. A deterministic two-order best-fit guillotine heuristic fits rectangles on equal-sized sheets. Results are not proven optimal and exclude clamps, defects, trims, blade travel and machine constraints. Rotation is per part; disable it for grain-sensitive parts. Remainder includes kerf and offcuts.",
};
function Sheet({ report, index = 0, selected, onSelect }) {
  const s = report.sheets[index],
    st = report.input.stock;
  return s ? (
    <svg
      className="sheet-drawing"
      viewBox={`-30 -30 ${st.width + 60} ${st.height + 60}`}
      role="img"
      aria-label={`Sheet ${index + 1} cutting layout. Dimensions in millimetres.`}
    >
      <rect
        width={st.width}
        height={st.height}
        fill="var(--sheet)"
        stroke="var(--ink)"
        strokeWidth="3"
      />
      {s.placements.map((p) => (
        <g key={p.key} onClick={() => onSelect?.(p.key)} className="svg-part">
          <rect
            x={p.x}
            y={p.y}
            width={p.width}
            height={p.height}
            fill={selected === p.key ? "var(--accent)" : "var(--wood)"}
            stroke="var(--ink)"
            strokeWidth={selected === p.key ? 7 : 2}
          />
          <text
            x={p.x + 10}
            y={p.y + Math.min(p.height / 2, 32)}
            fontSize={Math.min(
              30,
              p.height / 3,
              (p.width / (p.key.length + 1)) * 1.5,
            )}
            fill="var(--sheet-ink)"
          >
            {p.key}
          </text>
        </g>
      ))}
    </svg>
  ) : (
    <div className="scene-fallback">
      No parts fit the available sheet stock.
    </div>
  );
}
function Landing(props) {
  const [kerf, setKerf] = useState(3),
    [separated, setSep] = useState(false),
    [selected, setSelected] = useState("");
  const report = useMemo(() => plan({ ...sample(), kerf }), [kerf]);
  return (
    <>
      <PublicNav config={config} {...props} />
      <main id="main">
        <section className="kerf-hero">
          <div className="hero-copy">
            <h1>
              Good builds
              <br />
              begin on paper.
            </h1>
            <p>
              Turn your parts list into a cutting plan. Account for every sheet,
              every part and the space your blade takes.
            </p>
            <div className="hero-actions">
              <button
                className="primary"
                onClick={props.onSignup}
                disabled={props.busy}
              >
                Plan a cut <span className="arrow">↗</span>
              </button>
              <button onClick={props.onDemo} disabled={props.busy}>
                Explore the sample job
              </button>
            </div>
          </div>
          <div className="kerf-facts">
            <p>
              A cutting desk for makers, small workshops and careful material
              planning.
            </p>
            <span>Millimetres throughout.</span>
            <span>No account needed to try the example.</span>
          </div>
        </section>
        <section className="cutting-stage" data-ui>
          <div className="cutting-caption">
            <strong>Cabinet workshop</strong>
            <p>
              1,220 × 2,440 mm stock · {report.placed} of {report.requested}{" "}
              parts placed · {report.sheets.length} sheets
            </p>
            <label className="kerf-slider">
              Blade kerf{" "}
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={kerf}
                onChange={(e) => setKerf(+e.target.value)}
              />
              <output>{kerf} mm</output>
            </label>
            <button onClick={() => setSep((v) => !v)} aria-pressed={separated}>
              {separated ? "Return to sheet" : "Lift the cut pieces"}
            </button>
            <p className="caption">
              {selected
                ? "Selected: " + selected
                : "Select a part in the 3D layout."}
            </p>
          </div>
          <div className="cut-canvas">
            <Suspense fallback={<Sheet report={report} />}>
              <CutScene
                report={report}
                separated={separated}
                onSelect={setSelected}
              />
            </Suspense>
          </div>
          <div className="stage-bottom">
            <span>Live plan from invented cabinet dimensions</span>
            <span>Guillotine heuristic · not a machine toolpath</span>
          </div>
        </section>
        <section className="kerf-story tech-story" id="method">
          <div>
            <h2>
              The blade needs
              <br />
              room, too.
            </h2>
            <p>
              A zero-width cut is a nice drawing, not a workshop plan. KerfLab
              leaves room between parts, respects rotation settings, and stops
              when your stock runs out.
            </p>
          </div>
          <div className="cut-explainer" data-ui>
            <div className="material left">
              <span>Part A</span>
            </div>
            <div className="kerf-gap">
              <span>Kerf</span>
            </div>
            <div className="material right">
              <span>Part B</span>
            </div>
            <p>
              The gap belongs to the cut. Stock dimensions, orientation and
              actual blade width remain your responsibility to verify.
            </p>
          </div>
        </section>
        <section className="kerf-output tech-story">
          <h2>
            From dimensions
            <br />
            to the workshop.
          </h2>
          <div>
            <article>
              <h3>Build a real parts list</h3>
              <p>
                Set sheet quantity and size. Add rectangular parts, counts and
                rotation rules. Import a job JSON to pick up where you left off.
              </p>
            </article>
            <article>
              <h3>See what fits</h3>
              <p>
                Inspect each sheet and every placed part. Unplaced parts stay
                visible with a reason. Two deterministic packing orders compete
                for the best result found.
              </p>
            </article>
            <article>
              <h3>Take the plan with you</h3>
              <p>
                Download sheet SVGs, a CSV label list and a reusable job
                configuration. Save workshop notes alongside your plan.
              </p>
            </article>
          </div>
        </section>
      </main>
      <Footer config={config} />
    </>
  );
}
function Workspace({ ws }) {
  const [id, setId] = useState(""),
    [dialog, setDialog] = useState(""),
    [sheet, setSheet] = useState(0),
    [selected, setSelected] = useState(""),
    [view, setView] = useState("flat");
  const r = ws.records.find((r) => r.id === id) || ws.records[0],
    report = r?.report;
  const actualSheet = Math.min(
      sheet,
      Math.max(0, (report?.sheets.length ?? 0) - 1),
    ),
    piece = report?.sheets[actualSheet]?.placements.find(
      (p) => p.key === selected,
    );
  return (
    <Shell ws={ws} config={config}>
      <div className="work-head">
        <div>
          <h1>Cutting room</h1>
          <p>Rectangular parts. Limited sheets. Room for the blade.</p>
        </div>
        <div className="actions">
          <button disabled={ws.busy || !r} onClick={() => ws.exportData()}>
            Export job index
          </button>
          <button
            className="primary"
            disabled={ws.busy}
            onClick={() => setDialog("new")}
          >
            New cutting job
          </button>
        </div>
      </div>
      {!r ? (
        <Empty
          title="Bring your parts list"
          label="Create cutting job"
          onAction={() => setDialog("new")}
        >
          Start with sheet dimensions, a blade width and the parts you need.
        </Empty>
      ) : (
        <>
          <div className="check-toolbar">
            <RecordPicker
              ws={ws}
              selected={r}
              onSelect={(v) => {
                setId(v);
                setSheet(0);
                setSelected("");
              }}
              label="Saved job"
            />
            <div className="actions">
              <button onClick={() => setDialog("edit")}>Edit dimensions</button>
              <button onClick={() => setDialog("note")}>Workshop note</button>
              <button onClick={() => setDialog("delete")}>Delete</button>
            </div>
          </div>
          <div className="metric-line">
            <div>
              <strong>
                {report.placed} / {report.requested}
              </strong>
              <span>Parts placed</span>
            </div>
            <div>
              <strong>
                {report.sheets.length} / {r.input.stock.quantity}
              </strong>
              <span>Sheets used / available</span>
            </div>
            <div>
              <strong>{report.utilization.toFixed(1)}%</strong>
              <span>Part area / used sheet area</span>
            </div>
            <div>
              <strong>{r.input.kerf} mm</strong>
              <span>Blade kerf</span>
            </div>
          </div>
          <div className="cut-work-grid">
            <section className="panel">
              <div className="panel-head">
                <h2>Sheet layout</h2>
                <div className="actions">
                  <button
                    disabled={!report.sheets.length}
                    onClick={() =>
                      download(
                        svg(report, actualSheet),
                        `kerflab-sheet-${actualSheet + 1}.svg`,
                        "image/svg+xml",
                      )
                    }
                  >
                    Download SVG
                  </button>
                </div>
              </div>
              <div className="tabs">
                {report.sheets.map((s, i) => (
                  <button
                    key={i}
                    aria-pressed={actualSheet === i}
                    onClick={() => {
                      setSheet(i);
                      setSelected("");
                    }}
                  >
                    Sheet {i + 1}
                  </button>
                ))}
                <button
                  aria-pressed={view === "3d"}
                  onClick={() => setView((v) => (v === "3d" ? "flat" : "3d"))}
                >
                  {view === "3d" ? "Show flat plan" : "Inspect in 3D"}
                </button>
              </div>
              <div className="plan-stage">
                {view === "flat" ? (
                  <Sheet
                    report={report}
                    index={actualSheet}
                    selected={selected}
                    onSelect={setSelected}
                  />
                ) : (
                  <Suspense fallback={<p>Opening 3D view…</p>}>
                    <CutScene
                      report={report}
                      index={actualSheet}
                      separated
                      onSelect={setSelected}
                    />
                  </Suspense>
                )}
              </div>
              <p className="caption">
                {r.input.stock.width} × {r.input.stock.height} mm · outlines
                show part boundaries, not blade-centre toolpaths.
              </p>
              {piece && (
                <p className="selected-part">
                  <strong>
                    {piece.key} · {piece.name}
                  </strong>
                  <span>
                    {piece.width} × {piece.height} mm · origin {piece.x},{" "}
                    {piece.y} mm ·{" "}
                    {piece.rotated ? "rotated" : "original orientation"}
                  </span>
                </p>
              )}
            </section>
            <aside className="panel">
              <h2>On this sheet</h2>
              <p className="caption">
                Select a part to inspect its exact size and position.
              </p>
              <div className="part-list">
                {report.sheets[actualSheet]?.placements.map((p) => (
                  <button
                    key={p.key}
                    aria-pressed={selected === p.key}
                    onClick={() => setSelected(p.key)}
                  >
                    <strong>{p.key}</strong>
                    <span>{p.name}</span>
                    <small>
                      {p.width} × {p.height} mm{p.rotated ? " · rotated" : ""}
                    </small>
                  </button>
                ))}
              </div>
              <div className="exports">
                <button
                  onClick={() =>
                    download(labels(report), "kerflab-labels.csv", "text/csv")
                  }
                >
                  Download cut labels
                </button>
                <button
                  onClick={() => jsonDownload(r.input, "kerflab-job.json")}
                >
                  Download job JSON
                </button>
              </div>
            </aside>
          </div>
          {report.unplaced.length > 0 && (
            <section className="panel unplaced">
              <h2>{report.unplaced.length} parts still need space</h2>
              <p className="caption">
                Try more stock, smaller dimensions or allow rotation where grain
                permits.
              </p>
              {report.unplaced.map((p) => (
                <p key={p.key}>
                  <strong>{p.key}</strong> · {p.width} × {p.height} mm ·{" "}
                  {p.reason}
                </p>
              ))}
            </section>
          )}
          {r.note && (
            <div className="note-text">
              <strong>Workshop note</strong>
              <p>{r.note}</p>
            </div>
          )}
          <p className="workspace-foot">
            {report.method}. Not proven optimal. Remainder includes kerf and
            offcuts. Verify grain, trim allowance, clamps and safe cutting order
            before using the plan.
          </p>
        </>
      )}
      {["new", "edit"].includes(dialog) && (
        <JobForm
          key={dialog + r?.id}
          record={dialog === "edit" ? r : null}
          ws={ws}
          onClose={() => setDialog("")}
          onSaved={(v) => {
            setId(v.id);
            setSheet(0);
            setSelected("");
            setDialog("");
          }}
        />
      )}
      {dialog === "note" && r && (
        <Note ws={ws} record={r} onClose={() => setDialog("")} />
      )}
      {dialog === "delete" && r && (
        <Remove ws={ws} record={r} onClose={() => setDialog("")} />
      )}
    </Shell>
  );
}
function JobForm({ record, ws, onClose, onSaved }) {
  const [title, setTitle] = useState(record?.title ?? ""),
    [input, setInput] = useState(
      record?.input ?? {
        stock: { width: 1220, height: 2440, quantity: 1 },
        kerf: 3,
        parts: [
          {
            id: "part1",
            name: "Shelf",
            width: 500,
            height: 600,
            quantity: 2,
            rotate: true,
          },
        ],
      },
    ),
    [error, setError] = useState("");
  const patch = (i, key, value) =>
    setInput((v) => ({
      ...v,
      parts: v.parts.map((p, j) => (i === j ? { ...p, [key]: value } : p)),
    }));
  return (
    <Dialog
      title={record ? "Edit cutting job" : "New cutting job"}
      onClose={onClose}
      className="wide-dialog"
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            plan(input);
            setError("");
            const value = record
              ? await ws.act(record, "plan", { input })
              : await ws.create({ title, input });
            if (value) onSaved(value);
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        <Field label="Job name">
          <input
            required
            maxLength="100"
            value={title}
            disabled={!!record}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
        <div className="stock-fields">
          {["width", "height", "quantity"].map((k) => (
            <Field
              key={k}
              label={"Stock " + k + (k === "quantity" ? "" : " (mm)")}
            >
              <input
                type="number"
                min="1"
                max={k === "quantity" ? 10 : 10000}
                step={k === "quantity" ? 1 : "any"}
                required
                value={input.stock[k]}
                onChange={(e) =>
                  setInput((v) => ({
                    ...v,
                    stock: { ...v.stock, [k]: +e.target.value },
                  }))
                }
              />
            </Field>
          ))}
          <Field label="Kerf (mm)">
            <input
              type="number"
              min="0"
              max="20"
              step="any"
              required
              value={input.kerf}
              onChange={(e) =>
                setInput((v) => ({ ...v, kerf: +e.target.value }))
              }
            />
          </Field>
        </div>
        <div className="panel-head">
          <h2>Parts · millimetres</h2>
          <button
            type="button"
            disabled={input.parts.length >= 30}
            onClick={() =>
              setInput((v) => ({
                ...v,
                parts: [
                  ...v.parts,
                  {
                    id: crypto.randomUUID(),
                    name: "New part",
                    width: 300,
                    height: 400,
                    quantity: 1,
                    rotate: true,
                  },
                ],
              }))
            }
          >
            Add part
          </button>
        </div>
        <div className="table-scroll">
          <table className="part-form">
            <thead>
              <tr>
                <th>Name</th>
                <th>Width</th>
                <th>Height</th>
                <th>Qty</th>
                <th>Rotate</th>
                <th>Remove</th>
              </tr>
            </thead>
            <tbody>
              {input.parts.map((p, i) => (
                <tr key={p.id}>
                  <td>
                    <input
                      aria-label={"Part " + (i + 1) + " name"}
                      required
                      maxLength="60"
                      value={p.name}
                      onChange={(e) => patch(i, "name", e.target.value)}
                    />
                  </td>
                  {["width", "height", "quantity"].map((k) => (
                    <td key={k}>
                      <input
                        aria-label={"Part " + (i + 1) + " " + k}
                        required
                        type="number"
                        min="1"
                        max={k === "quantity" ? 80 : 10000}
                        step={k === "quantity" ? 1 : "any"}
                        value={p[k]}
                        onChange={(e) => patch(i, k, +e.target.value)}
                      />
                    </td>
                  ))}
                  <td>
                    <input
                      aria-label={"Allow rotation for part " + (i + 1)}
                      type="checkbox"
                      checked={p.rotate}
                      onChange={(e) => patch(i, "rotate", e.target.checked)}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      aria-label={"Remove part " + (i + 1)}
                      disabled={input.parts.length === 1}
                      onClick={() =>
                        setInput((v) => ({
                          ...v,
                          parts: v.parts.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="caption">
          Disable rotation for grain-sensitive parts. Include any required edge
          trim in your stock dimensions. At most 80 individual parts and 10
          identical stock sheets.
        </p>
        <div className="actions">
          <button
            type="button"
            onClick={() => {
              setInput(sample());
              setError("");
            }}
          >
            Use cabinet example
          </button>
          <Field label="Import job JSON">
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  const v = JSON.parse(
                    await readText(e.target.files[0], 50000),
                  );
                  setInput(plan(v).input);
                  setError("");
                } catch (e) {
                  setError(e.message);
                }
              }}
            />
          </Field>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={ws.busy}>
            {ws.busy ? "Planning…" : "Save cutting plan"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
createRoot(document.getElementById("root")).render(
  <Root config={config} landing={Landing}>
    {(ws) => <Workspace ws={ws} />}
  </Root>,
);
