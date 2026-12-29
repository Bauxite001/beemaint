import type { Category, Designer, Project } from "./types";

export const categoryOf = (project: Project, categories: Category[]) =>
  categories.find((c) => c.id === project.category_id);

export const designersOf = (project: Project, designers: Designer[]) =>
  designers.filter((d) => project.credit_ids.includes(d.id));

/** "Kitchen, demonstration project" under a photograph. */
export function captionOf(project: Project, categories: Category[]) {
  const category = categoryOf(project, categories);
  const name = category?.singular || category?.name;
  if (!project.is_demo) return name ?? "";
  return name ? `${name}, demonstration project` : "Demonstration project";
}

export function creditOf(project: Project, designers: Designer[]) {
  const names = designersOf(project, designers).map((d) => d.name);
  if (names.length === 0) return "";
  return `${project.is_demo ? "Sample credit" : "Designed by"}${project.is_demo ? ":" : ""} ${names.join(" and ")}`;
}
