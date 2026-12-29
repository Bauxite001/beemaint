"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deletePhotos, deleteRow, photoPaths, saveOrder, saveRow, slugify, type Row, type Table } from "@/lib/admin-data";
import type { Photo } from "@/lib/types";
import { Choice, DeleteButton, PhotoField, Status, Tag, Text, Thumb, Tick, quiet } from "./ui";

export type Field =
  | { kind: "text"; name: string; label: string; hint?: string; lines?: number; required?: boolean }
  | { kind: "slug"; name: "slug"; from: string; label: string; hint?: string }
  | { kind: "photo"; name: string; label: string }
  | { kind: "tick"; name: string; label: string; hint?: string }
  | { kind: "choice"; name: string; label: string; empty: string; options: { value: string; label: string }[] };

type Props = {
  table: Table;
  /** "service", "testimonial"… used in buttons and messages. */
  noun: string;
  titleField: string;
  thumbField?: string;
  fields: Field[];
  rows: Row[];
};

/** One editor for every simple list in the dashboard. */
export function CollectionEditor({ table, noun, titleField, thumbField, fields, rows }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState<Row | null>(null);
  const [working, setWorking] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  // Buttons stay off until the list on screen matches the database again.
  const busy = working || refreshing;
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const run = async (work: () => Promise<void>, done: string) => {
    setWorking(true);
    setError("");
    setMessage("");
    try {
      await work();
      setMessage(done);
      startRefresh(() => router.refresh());
    } catch (problem) {
      setError((problem as Error).message);
    }
    setWorking(false);
  };

  const blank = (): Row => {
    const row: Row = { id: crypto.randomUUID(), sort: rows.length + 1 };
    for (const field of fields) row[field.name] = field.kind === "tick" ? false : field.kind === "photo" || field.kind === "choice" ? null : "";
    return row;
  };

  const move = (index: number, by: number) => {
    const next = [...rows];
    next.splice(index + by, 0, ...next.splice(index, 1));
    return run(() => saveOrder(table, next), "Order saved.");
  };

  const save = (row: Row) =>
    run(async () => {
      for (const field of fields) {
        if (field.kind === "text" && field.required && !String(row[field.name]).trim()) throw new Error(`${field.label} is empty.`);
      }
      const before = rows.find((r) => r.id === row.id);
      await saveRow(table, row);
      const kept = photoPaths(row);
      await deletePhotos(photoPaths(before).filter((path) => !kept.includes(path)));
      setEditing(null);
    }, "Saved. The website is up to date.");

  return (
    <div>
      <div className="mb-5 flex min-h-11 flex-wrap items-center gap-4">
        {!editing && (
          <button type="button" className="button" onClick={() => setEditing(blank())}>
            Add a {noun}
          </button>
        )}
        <Status error={error} message={message} />
      </div>

      {editing && !rows.some((r) => r.id === editing.id) && (
        <RowForm {...{ fields, busy, save, titleField }} row={editing} isNew onCancel={() => setEditing(null)} />
      )}
      {rows.length === 0 && !editing && <p>Nothing here yet.</p>}

      <ul className="border-t border-spruce/40">
        {rows.map((row, i) => (
          <li key={row.id} className="border-b border-spruce/40 py-4">
            {editing?.id === row.id ? (
              <RowForm {...{ fields, busy, save, titleField }} row={editing} onCancel={() => setEditing(null)} />
            ) : (
              <div className="flex flex-wrap items-center gap-4">
                {thumbField && <Thumb photo={row[thumbField] as Photo | null} />}
                <div className="min-w-40 flex-1">
                  <h2 className="line-clamp-2">{String(row[titleField])}</h2>
                  {row.published === false && <Tag>Hidden</Tag>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={quiet} disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label={`Move ${row[titleField]} up`}>
                    Up
                  </button>
                  <button type="button" className={quiet} disabled={busy || i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${row[titleField]} down`}>
                    Down
                  </button>
                  <button type="button" className={quiet} disabled={busy} onClick={() => setEditing(row)} aria-label={`Edit ${row[titleField]}`}>
                    Edit
                  </button>
                  <DeleteButton
                    what={`this ${noun}`}
                    disabled={busy}
                    onDelete={() => run(() => deleteRow(table, row.id, photoPaths(row)), "Deleted.")}
                  />
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function RowForm({
  fields,
  row,
  isNew = false,
  busy,
  titleField,
  save,
  onCancel,
}: {
  fields: Field[];
  row: Row;
  isNew?: boolean;
  busy: boolean;
  titleField: string;
  save: (row: Row) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState(row);
  const [ownSlug, setOwnSlug] = useState(!isNew);
  const slug = fields.find((f) => f.kind === "slug");
  const set = (name: string, value: unknown) =>
    setDraft((now) => ({
      ...now,
      [name]: value,
      ...(slug && !ownSlug && name === slug.from ? { slug: slugify(String(value)) } : {}),
    }));

  return (
    <form
      className="grid max-w-3xl gap-5 py-4"
      onSubmit={(event) => {
        event.preventDefault();
        save(draft);
      }}
    >
      <h2 className="display text-[1.75rem]">{isNew ? "New" : `Edit: ${String(row[titleField]).slice(0, 60)}`}</h2>
      {fields.map((field) => {
        const value = draft[field.name];
        if (field.kind === "photo") return <PhotoField key={field.name} label={field.label} photo={value as Photo | null} onChange={(v) => set(field.name, v)} />;
        if (field.kind === "tick") return <Tick key={field.name} label={field.label} hint={field.hint} checked={Boolean(value)} onChange={(v) => set(field.name, v)} />;
        if (field.kind === "choice")
          return <Choice key={field.name} label={field.label} empty={field.empty} options={field.options} value={String(value ?? "")} onChange={(v) => set(field.name, v || null)} />;
        if (field.kind === "slug")
          return (
            <Text
              key={field.name}
              label={field.label}
              hint={field.hint}
              value={String(value ?? "")}
              onChange={(v) => {
                setOwnSlug(true);
                setDraft((now) => ({ ...now, slug: v }));
              }}
            />
          );
        return <Text key={field.name} label={field.label} hint={field.hint} lines={field.lines} required={field.required} value={String(value ?? "")} onChange={(v) => set(field.name, v)} />;
      })}
      <div className="flex gap-3">
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Saving" : "Save"}
        </button>
        <button type="button" className={quiet} onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}
