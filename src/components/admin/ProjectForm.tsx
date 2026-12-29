"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deletePhotos, photoPaths, saveRow, slugify } from "@/lib/admin-data";
import type { Category, Designer, Project, ProjectPhoto } from "@/lib/types";
import { Choice, DeleteButton, FocusPicker, Status, Text, Tick, UploadButton, quiet } from "./ui";

export function ProjectForm({ project, isNew: startsNew, categories, designers }: { project: Project; isNew: boolean; categories: Category[]; designers: Designer[] }) {
  const router = useRouter();
  const [isNew, setIsNew] = useState(startsNew);
  const [draft, setDraft] = useState(project);
  const [saved, setSaved] = useState(project);
  const [ownSlug, setOwnSlug] = useState(!startsNew);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [uploadError, setUploadError] = useState("");
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const set = (change: Partial<Project>) => {
    setMessage("");
    setError("");
    setDraft((now) => ({ ...now, ...change }));
  };
  const setPhoto = (index: number, change: Partial<ProjectPhoto>) =>
    setDraft((now) => ({ ...now, images: now.images.map((photo, i) => (i === index ? { ...photo, ...change } : photo)) }));
  const movePhoto = (index: number, to: number) =>
    setDraft((now) => {
      const images = [...now.images];
      images.splice(to, 0, ...images.splice(index, 1));
      return { ...now, images };
    });

  const save = async () => {
    setError("");
    setMessage("");
    if (!draft.title.trim()) return setError("Give the project a title.");
    if (!draft.slug) return setError("Give the project a web address.");
    if (draft.published && draft.images.length === 0) return setError("Add at least one photograph before showing the project on the website.");
    setBusy(true);
    try {
      await saveRow("projects", draft);
      const kept = photoPaths(draft.images);
      await deletePhotos(photoPaths(saved.images).filter((path) => !kept.includes(path)));
      setSaved(draft);
      setMessage(draft.published ? "Saved. The website is up to date." : "Saved. The project is still hidden from the website.");
      if (isNew) {
        // The page now has its own address, without losing the message above.
        setIsNew(false);
        window.history.replaceState(window.history.state, "", `/admin/projects/${draft.id}`);
      } else router.refresh();
    } catch (problem) {
      setError((problem as Error).message);
    }
    setBusy(false);
  };

  return (
    <form
      className="max-w-4xl"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <p className="mb-4">
        <Link href="/admin" className="link">
          All projects
        </Link>
      </p>
      <h1 className="display mb-8 text-[2.75rem]">{draft.title || "New project"}</h1>

      <div className="grid gap-6">
        <Text label="Title" required value={draft.title} onChange={(title) => set({ title, ...(ownSlug ? {} : { slug: slugify(title) }) })} />
        <Text
          label="Web address"
          hint={`The page will be at /work/${draft.slug || "…"}. Use small letters, numbers and hyphens. Changing it breaks links people have already shared.`}
          value={draft.slug}
          onChange={(slug) => {
            setOwnSlug(true);
            set({ slug });
          }}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <Choice
            label="Category"
            empty="No category"
            value={draft.category_id ?? ""}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(id) => set({ category_id: id || null })}
          />
          <fieldset>
            <legend>Designed by</legend>
            {designers.map((designer) => (
              <Tick
                key={designer.id}
                label={designer.name}
                checked={draft.credit_ids.includes(designer.id)}
                onChange={(on) => set({ credit_ids: on ? [...draft.credit_ids, designer.id] : draft.credit_ids.filter((id) => id !== designer.id) })}
              />
            ))}
          </fieldset>
        </div>
        <Text label="Short description" hint="One or two sentences, shown large beside the title." lines={3} value={draft.summary} onChange={(summary) => set({ summary })} />
        <Text label="Longer notes (optional)" hint="What the client asked for, what changed, which finishes were chosen." lines={6} value={draft.notes} onChange={(notes) => set({ notes })} />

        <fieldset>
          <legend className="display mb-2 text-[1.75rem]">Photographs</legend>
          <p className="mb-4 max-w-[40em]">
            The first photograph is the cover. Give the others a label such as Light, Walls or Texture, and a short note about it.
          </p>
          <ol className="grid gap-4">
            {draft.images.map((photo, i) => (
              <li key={photo.path} className="grid gap-5 border border-spruce/40 p-4 md:grid-cols-[2fr_3fr]">
                <FocusPicker photo={photo} onChange={(change) => setPhoto(i, change)} />
                <div className="grid content-start gap-4">
                  {i === 0 ? <p className="display text-[1.375rem]">Cover</p> : <Text label="Label" value={photo.label} onChange={(label) => setPhoto(i, { label })} />}
                  {i > 0 && <Text label="Note" lines={2} value={photo.note} onChange={(note) => setPhoto(i, { note })} />}
                  <Text label="Describe the photograph" hint="Read aloud to visitors who cannot see it." lines={2} value={photo.alt} onChange={(alt) => setPhoto(i, { alt })} />
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={quiet} disabled={i === 0} onClick={() => movePhoto(i, i - 1)} aria-label={`Move photograph ${i + 1} up`}>
                      Up
                    </button>
                    <button type="button" className={quiet} disabled={i === draft.images.length - 1} onClick={() => movePhoto(i, i + 1)} aria-label={`Move photograph ${i + 1} down`}>
                      Down
                    </button>
                    {i > 0 && (
                      <button type="button" className={quiet} onClick={() => movePhoto(i, 0)}>
                        Make cover
                      </button>
                    )}
                    <DeleteButton what="this photograph" onDelete={() => set({ images: draft.images.filter((_, n) => n !== i) })} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <UploadButton
              label="Upload photographs"
              multiple
              onError={setUploadError}
              onUploaded={(photos) => {
                setError("");
                setDraft((now) => ({ ...now, images: [...now.images, ...photos.map((p) => ({ ...p, label: "", note: "" }))] }));
              }}
            />
            <Status error={uploadError} message="" />
          </div>
        </fieldset>

        <fieldset>
          <legend className="display mb-2 text-[1.75rem]">On the website</legend>
          <Tick label="Show on the website" checked={draft.published} onChange={(published) => set({ published })} />
          <Tick label="Feature on the homepage" hint="Featured rooms appear in the large sliding sequence." checked={draft.featured} onChange={(featured) => set({ featured })} />
          <Tick
            label="This is demonstration content"
            hint="Untick this only for real, completed projects. Demonstration projects are labelled everywhere."
            checked={draft.is_demo}
            onChange={(is_demo) => set({ is_demo })}
          />
        </fieldset>
      </div>

      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center gap-4 border-t border-spruce bg-plaster py-4">
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Saving" : "Save project"}
        </button>
        {!isNew && saved.published && (
          <a href={`/work/${saved.slug}`} target="_blank" rel="noopener" className="link">
            See it on the website
          </a>
        )}
        <Status error={error} message={message || (changed ? "You have changes that are not saved." : "")} />
      </div>
    </form>
  );
}
