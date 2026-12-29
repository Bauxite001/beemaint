"use client";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { deletePhotos, photoPaths, saveSettings } from "@/lib/admin-data";
import type { Project, Settings } from "@/lib/types";
import { Choice, PhotoField, Status, Text } from "./ui";

export function SettingsForm({ settings, projects }: { settings: Settings; projects: Pick<Project, "id" | "title">[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(settings);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const options = projects.map((p) => ({ value: p.id, label: p.title }));

  const set = <K extends keyof Settings>(name: K, value: Settings[K]) => {
    setMessage("");
    setDraft((now) => ({ ...now, [name]: value }));
  };
  const text = (name: { [K in keyof Settings]: Settings[K] extends string ? K : never }[keyof Settings], label: string, more: { lines?: number; hint?: string; type?: string } = {}) => (
    <Text label={label} value={draft[name]} onChange={(value) => set(name, value)} {...more} />
  );

  const save = async () => {
    setError("");
    setMessage("");
    const digits = draft.whatsapp.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) return setError("Write the WhatsApp number with its country code, for example +2348069789760.");
    if (draft.instagram && !/^https:\/\//.test(draft.instagram)) return setError("Write the Instagram address in full, starting with https://");
    setBusy(true);
    try {
      await saveSettings(draft);
      const kept = photoPaths(draft);
      await deletePhotos(photoPaths(saved).filter((path) => !kept.includes(path)));
      setSaved(draft);
      setMessage("Saved. The website is up to date.");
      router.refresh();
    } catch (problem) {
      setError((problem as Error).message);
    }
    setBusy(false);
  };

  return (
    <form
      className="max-w-3xl"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <Group title="Contact details">
        {text("whatsapp", "WhatsApp number", { hint: "With the country code." })}
        {text("whatsapp_message", "Message that opens in WhatsApp", { lines: 3 })}
        {text("email", "Email (optional)", { type: "email" })}
        {text("address", "Address (optional)", { hint: "Shown at the bottom of every page and on the contact page." })}
        {text("instagram", "Instagram address (optional)", { type: "url" })}
      </Group>
      <Group title="Opening of the homepage">
        <div className="grid gap-5 sm:grid-cols-2">
          {text("hero_left_word", "Word in the first room", { hint: "Four or five letters fit best." })}
          {text("hero_right_word", "Word in the second room", { hint: "Four or five letters fit best." })}
        </div>
        {text("hero_line", "Line above the button")}
        <PhotoField label="First room" photo={draft.hero_left_image} onChange={(photo) => set("hero_left_image", photo)} />
        <PhotoField label="Second room" photo={draft.hero_right_image} onChange={(photo) => set("hero_right_image", photo)} />
      </Group>
      <Group title="Homepage sections">
        {text("intro", "Introduction", { lines: 4 })}
        {text("intro_note", "Smaller line below it", { lines: 2 })}
        <Choice label="Room beside the introduction" empty="None" options={options} value={draft.intro_project_id} onChange={(id) => set("intro_project_id", id)} />
        <Choice
          label="Room shown layer by layer"
          empty="None"
          options={options}
          value={draft.layers_project_id}
          onChange={(id) => set("layers_project_id", id)}
        />
        <p className="text-base">The layers are that project&apos;s photographs that have both a label and a note. It needs at least two.</p>
        {text("portfolio_heading", "Portfolio heading")}
        {text("services_heading", "Services heading")}
      </Group>
      <Group title="Invitation to get in touch">
        {text("contact_heading", "Heading")}
        {text("contact_text", "Text", { lines: 3 })}
        <PhotoField label="Photograph" photo={draft.contact_image} onChange={(photo) => set("contact_image", photo)} />
      </Group>
      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-spruce bg-plaster py-4">
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Saving" : "Save website text"}
        </button>
        <Status error={error} message={message || (draft !== saved ? "You have changes that are not saved." : "")} />
      </div>
    </form>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-12 grid gap-5">
      <h2 className="display text-[1.75rem]">{title}</h2>
      {children}
    </section>
  );
}
