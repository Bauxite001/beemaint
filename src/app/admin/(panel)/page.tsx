import { ProjectList } from "@/components/admin/ProjectList";
import { AdminTitle } from "@/components/admin/ui";
import { adminRows } from "@/lib/admin-rows";
import type { Category, Designer, Project } from "@/lib/types";

export default async function ProjectsPage() {
  const [projects, categories, designers] = await Promise.all([
    adminRows<Project>("projects"),
    adminRows<Category>("categories"),
    adminRows<Designer>("designers"),
  ]);
  return (
    <>
      <AdminTitle title="Projects">The order here is the order on the website.</AdminTitle>
      <ProjectList {...{ projects, categories, designers }} />
    </>
  );
}
