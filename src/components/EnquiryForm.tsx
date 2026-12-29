"use client";
import { useState, type FormEvent } from "react";
import { whatsappLink } from "@/lib/whatsapp";
import type { Settings } from "@/lib/types";

/** Writes the first WhatsApp message. Nothing typed here is stored by the website. */
export function EnquiryForm({ settings, rooms }: { settings: Pick<Settings, "whatsapp" | "whatsapp_message">; rooms: string[] }) {
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const details = read("details");
    if (!details) {
      setError("Write a few words about the room first.");
      event.currentTarget.querySelector("textarea")?.focus();
      return;
    }
    const lines = [settings.whatsapp_message, "", `Space: ${read("room")}`, details];
    if (read("name")) lines.push("", `My name is ${read("name")}.`);
    window.open(whatsappLink(settings, lines.join("\n")), "_blank", "noopener");
  };

  const field = "mt-1.5 block w-full border border-spruce bg-transparent px-4 py-3 text-spruce";
  return (
    <form onSubmit={submit} noValidate className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <label>
          Your name
          <input name="name" autoComplete="name" className={field} />
        </label>
        <label>
          Which space?
          <select name="room" className={`${field} min-h-[3.375rem]`}>
            {[...rooms, "A whole home", "Something else"].map((room) => (
              <option key={room}>{room}</option>
            ))}
          </select>
        </label>
      </div>
      <div>
        <label htmlFor="details">What would you like to change?</label>
        <textarea
          id="details"
          name="details"
          rows={5}
          className={field}
          aria-describedby="details-error"
          aria-invalid={Boolean(error)}
          onChange={() => setError("")}
        />
        <p id="details-error" aria-live="polite" className="mt-2 text-danger">
          {error}
        </p>
      </div>
      <div>
        <button type="submit" className="button button-enquire">
          Continue in WhatsApp
        </button>
        <p className="mt-3 text-base">WhatsApp opens with your message ready. You press send, and can add photos there.</p>
      </div>
    </form>
  );
}
