import type { Settings } from "./types";

type Contact = Pick<Settings, "whatsapp" | "whatsapp_message">;

export function whatsappLink(contact: Contact, message?: string) {
  const digits = contact.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message ?? contact.whatsapp_message)}`;
}

export const projectMessage = (title: string) =>
  `Hello Beemmainteriors, I came across "${title}" on your website and would like to discuss an interior design project.`;

/** +2348069789760 becomes +234 806 978 9760. Other numbers are shown as typed. */
export function formatPhone(phone: string) {
  const match = phone.replace(/[^\d+]/g, "").match(/^\+234(\d{3})(\d{3})(\d{4})$/);
  return match ? `+234 ${match[1]} ${match[2]} ${match[3]}` : phone;
}
