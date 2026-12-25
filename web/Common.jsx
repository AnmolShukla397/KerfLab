import React, { useState } from "react";
import { Dialog, Field, Profile } from "./Kit.jsx";
import { Brand, download } from "./UI.jsx";
export function Shell({ ws, config, children }) {
  return (
    <>
      <header className="work-nav">
        <Brand config={config} />
        <span>{config.workspace}</span>
        <Profile ws={ws} config={config} />
      </header>
      <main id="main" className="work-main" data-ui>
        {children}
      </main>
    </>
  );
}
export function PublicNav({ config, onLogin, onSignup, busy }) {
  return (
    <header className="public-nav">
      <Brand config={config} />
      <nav>
        <a href="#method">How it works</a>
        <button onClick={onLogin} disabled={busy}>
          Sign in
        </button>
        <button onClick={onSignup} disabled={busy}>
          Create account
        </button>
      </nav>
    </header>
  );
}
export function Note({ ws, record, onClose }) {
  const [note, setNote] = useState(record.note);
  return (
    <Dialog title="Review note" onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await ws.act(record, "note", { note })) onClose();
        }}
      >
        <Field label="Note">
          <textarea
            rows="6"
            maxLength="3000"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        <div className="dialog-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={ws.busy}>
            Save note
          </button>
        </div>
      </form>
    </Dialog>
  );
}
export function Remove({ ws, record, onClose }) {
  return (
    <Dialog title="Delete saved work?" onClose={onClose}>
      <p>
        Delete “{record.title}” from this account? Download a JSON backup from
        your profile first if you need a copy.
      </p>
      <div className="dialog-actions">
        <button onClick={onClose}>Keep it</button>
        <button
          className="danger"
          disabled={ws.busy}
          onClick={async () => {
            if (await ws.remove(record)) onClose();
          }}
        >
          Delete permanently
        </button>
      </div>
    </Dialog>
  );
}
export async function readText(file, limit = 150000) {
  if (!file) return "";
  if (file.size > limit)
    throw Error(
      "This file exceeds the " + Math.round(limit / 1000) + " KB limit.",
    );
  return file.text();
}
export const jsonDownload = (value, name) =>
  download(JSON.stringify(value, null, 2), name, "application/json");
export function RecordPicker({ ws, selected, onSelect, label }) {
  return (
    <label className="picker">
      <span>{label}</span>
      <select
        value={selected?.id ?? ""}
        onChange={(e) => onSelect(e.target.value)}
      >
        {ws.records.map((r) => (
          <option key={r.id} value={r.id}>
            {r.title}
          </option>
        ))}
      </select>
    </label>
  );
}
