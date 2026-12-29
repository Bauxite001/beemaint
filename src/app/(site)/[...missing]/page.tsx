import { notFound } from "next/navigation";

/** Unknown addresses get the website's own "not here" page, with its menu and footer. */
export default function Missing() {
  notFound();
}
