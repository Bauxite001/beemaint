import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { AdminTitle } from "@/components/admin/ui";
import { adminRows } from "@/lib/admin-rows";
import type { Project } from "@/lib/types";
export default async function BeforeAfterPage() {
  const projects = await adminRows<Project>("projects");
  return (
    <>
      <AdminTitle title="Before and after">Two photographs of the same room, taken from the same spot. The section stays off the website until a pair is shown.</AdminTitle>
      <CollectionEditor
        table="before_after"
        noun="pair"
        titleField="title"
        thumbField="after_image"
        fields={[
          { kind: "text", name: "title", label: "Title", required: true },
          { kind: "photo", name: "before_image", label: "Before" },
          { kind: "photo", name: "after_image", label: "After" },
          { kind: "choice", name: "project_id", label: "Also show on this project", empty: "Homepage only", options: projects.map((p) => ({ value: p.id, label: p.title })) },
          { kind: "tick", name: "published", label: "Show on the website" },
        ]}
        rows={await adminRows("before_after")}
      />
    </>
  );
}
