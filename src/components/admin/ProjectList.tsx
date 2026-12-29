"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteRow, photoPaths, saveOrder, saveRow } from "@/lib/admin-data";
import type { Category, Designer, Project } from "@/lib/types";
import { DeleteButton, Status, Tag, Thumb, quiet } from "./ui";

export function ProjectList({ projects, categories, designers }: { projects: Project[]; categories: Category[]; designers: Designer[] }) {
  const router = useRouter();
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
  const move = (index: number, by: number) => {
    const next = [...projects];
    next.splice(index + by, 0, ...next.splice(index, 1));
    return run(() => saveOrder("projects", next), "Order saved.");
  };

  return (
    <div>
      <div className="mb-5 flex min-h-11 flex-wrap items-center gap-4">
        <Link href="/admin/projects/new" className="button">
          Add a project
        </Link>
        <Status error={error} message={message} />
      </div>
      {projects.length === 0 && <p>No projects yet.</p>}
      <ul className="border-t border-spruce/40">
        {projects.map((project, i) => {
          const facts = [
            categories.find((c) => c.id === project.category_id)?.name ?? "No category",
            designers.filter((d) => project.credit_ids.includes(d.id)).map((d) => d.name).join(" and ") || "No designer credited",
          ];
          return (
            <li key={project.id} className="flex flex-wrap items-center gap-4 border-b border-spruce/40 py-4">
              <Thumb photo={project.images[0]} />
              <div className="min-w-48 flex-1">
                <h2>
                  <Link href={`/admin/projects/${project.id}`} className="link">
                    {project.title}
                  </Link>
                </h2>
                <p className="text-base">{facts.join(". ")}</p>
                <p className="mt-1 flex flex-wrap gap-2">
                  {!project.published && <Tag>Hidden</Tag>}
                  {project.featured && <Tag>Featured</Tag>}
                  {project.is_demo && <Tag>Demonstration</Tag>}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={quiet} disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label={`Move ${project.title} up`}>
                  Up
                </button>
                <button type="button" className={quiet} disabled={busy || i === projects.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${project.title} down`}>
                  Down
                </button>
                <button
                  type="button"
                  className={quiet}
                  disabled={busy}
                  aria-pressed={project.featured}
                  aria-label={`${project.featured ? "Stop featuring" : "Feature"} ${project.title}`}
                  onClick={() =>
                    run(() => saveRow("projects", { ...project, featured: !project.featured }), project.featured ? "No longer featured." : "Featured on the homepage.")
                  }
                >
                  {project.featured ? "Unfeature" : "Feature"}
                </button>
                <DeleteButton
                  what="this project and its photographs"
                  disabled={busy}
                  onDelete={() => run(() => deleteRow("projects", project.id, photoPaths(project.images)), "Project deleted.")}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
