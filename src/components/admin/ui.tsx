"use client";
import Image from "next/image";
import { useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { uploadPhoto } from "@/lib/admin-data";
import { focus, photoUrl } from "@/lib/photo";
import type { Photo } from "@/lib/types";

export const input = "mt-1.5 block w-full border border-spruce/60 bg-white px-3.5 py-2.5 text-spruce focus:border-spruce";
export const quiet = "min-h-11 border border-spruce px-4 hover:bg-spruce hover:text-plaster disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-spruce";

export function Text({
  label,
  value,
  onChange,
  hint,
  lines,
  required,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  lines?: number;
  required?: boolean;
  type?: string;
}) {
  const id = useId();
  const shared = { id, value, required, "aria-describedby": hint ? `${id}-hint` : undefined, className: input };
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      {lines ? (
        <textarea rows={lines} {...shared} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} {...shared} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-base">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Choice({
  label,
  value,
  onChange,
  options,
  empty,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  empty: string;
}) {
  return (
    <label className="block">
      {label}
      <select className={`${input} min-h-[3.125rem]`} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{empty}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Tick({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer gap-3 py-1.5">
      <input type="checkbox" className="mt-1 size-5 shrink-0 accent-spruce" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {label}
        {hint && <span className="block text-base">{hint}</span>}
      </span>
    </label>
  );
}

/** Asks once more before anything is removed. */
export function DeleteButton({ what, onDelete, disabled }: { what: string; onDelete: () => void; disabled?: boolean }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={quiet} disabled={disabled} onClick={() => setAsking(true)}>
        Delete
      </button>
    );
  }
  return (
    <span role="group" aria-label={`Delete ${what}?`} className="flex flex-wrap items-center gap-2">
      <span>Delete {what}? This cannot be undone.</span>
      <button type="button" autoFocus className={quiet} onClick={() => setAsking(false)}>
        Keep it
      </button>
      <button
        type="button"
        className="min-h-11 bg-danger px-4 text-white"
        onClick={() => {
          setAsking(false);
          onDelete();
        }}
      >
        Yes, delete
      </button>
    </span>
  );
}

export function Status({ error, message }: { error: string; message: string }) {
  return (
    <p aria-live="polite" className={error ? "text-danger" : ""}>
      {error || message}
    </p>
  );
}

/** Click the most important part of a photograph, so it is never cropped away. */
export function FocusPicker({ photo, onChange }: { photo: Photo; onChange: (change: Partial<Photo>) => void }) {
  const pick = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === "pointermove" && !event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    const at = (value: number) => Math.round(Math.min(100, Math.max(0, value * 100)));
    onChange({ fx: at((event.clientX - box.left) / box.width), fy: at((event.clientY - box.top) / box.height) });
  };
  const nudge = (key: string) => {
    const by: Record<string, [number, number]> = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
    if (!by[key]) return false;
    const held = (value: number) => Math.min(100, Math.max(0, value));
    onChange({ fx: held(photo.fx + by[key][0]), fy: held(photo.fy + by[key][1]) });
    return true;
  };
  return (
    <div>
      <div
        role="group"
        tabIndex={0}
        aria-label={`Focal point, ${photo.fx} percent across and ${photo.fy} percent down. Use the arrow keys to move it.`}
        className="relative max-w-full cursor-crosshair touch-none"
        style={{ aspectRatio: `${photo.width || 3} / ${photo.height || 2}` }}
        onPointerDown={pick}
        onPointerMove={pick}
        onKeyDown={(event) => nudge(event.key) && event.preventDefault()}
      >
        <Image src={photoUrl(photo.path)} alt="" fill sizes="480px" quality={70} className="object-cover" draggable={false} />
        <span
          className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white outline-2 outline-spruce"
          style={{ left: `${photo.fx}%`, top: `${photo.fy}%` }}
        />
      </div>
      <p className="mt-1 text-base">Click the part that must stay visible when the photograph is cropped.</p>
    </div>
  );
}

export function UploadButton({
  label,
  multiple = false,
  onUploaded,
  onError,
}: {
  label: string;
  multiple?: boolean;
  onUploaded: (photos: Photo[]) => void;
  onError: (message: string) => void;
}) {
  const field = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState("");

  const upload = async (files: File[]) => {
    onError("");
    const photos: Photo[] = [];
    const problems: string[] = [];
    for (const [i, file] of files.entries()) {
      setProgress(files.length > 1 ? `Uploading ${i + 1} of ${files.length}` : "Uploading");
      try {
        photos.push(await uploadPhoto(file));
      } catch (error) {
        problems.push((error as Error).message);
      }
    }
    setProgress("");
    if (field.current) field.current.value = "";
    if (photos.length) onUploaded(photos);
    if (problems.length) onError(problems.join(" "));
  };

  return (
    <>
      <input
        ref={field}
        type="file"
        hidden
        multiple={multiple}
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(event) => upload(Array.from(event.target.files ?? []))}
      />
      <button type="button" className={quiet} disabled={Boolean(progress)} onClick={() => field.current?.click()}>
        <span aria-live="polite">{progress || label}</span>
      </button>
    </>
  );
}

export function PhotoField({ label, photo, onChange }: { label: string; photo: Photo | null; onChange: (photo: Photo | null) => void }) {
  const [error, setError] = useState("");
  return (
    <fieldset className="border border-spruce/40 p-4">
      <legend className="px-2">{label}</legend>
      {photo && (
        <div className="mb-4 grid gap-5 sm:grid-cols-2">
          <FocusPicker photo={photo} onChange={(change) => onChange({ ...photo, ...change })} />
          <Text
            label="Describe the photograph"
            hint="Read aloud to visitors who cannot see it."
            lines={3}
            value={photo.alt}
            onChange={(alt) => onChange({ ...photo, alt })}
          />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <UploadButton
          label={photo ? "Replace photograph" : "Upload photograph"}
          onError={setError}
          onUploaded={([next]) => onChange({ ...next, alt: photo?.alt ?? "" })}
        />
        {photo && (
          <button type="button" className={quiet} onClick={() => onChange(null)}>
            Remove
          </button>
        )}
      </div>
      <Status error={error} message="" />
    </fieldset>
  );
}

export function Thumb({ photo }: { photo?: Photo | null }) {
  return (
    <span className="relative block aspect-[4/3] w-24 shrink-0 overflow-hidden bg-eucalyptus sm:w-32">
      {photo && <Image src={photoUrl(photo.path)} alt="" fill sizes="128px" quality={70} className="object-cover" style={{ objectPosition: focus(photo) }} />}
    </span>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="bg-eucalyptus px-2 text-base">{children}</span>;
}

export function AdminTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="display text-[2.75rem]">{title}</h1>
      {children && <div className="mt-3 max-w-[40em]">{children}</div>}
    </header>
  );
}
