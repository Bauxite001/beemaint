import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { AdminTitle } from "@/components/admin/ui";
import { adminRows } from "@/lib/admin-rows";

export default async function CategoriesPage() {
  return (
    <>
      <AdminTitle title="Categories">These become the filters on the Work page. A category with no projects is not shown.</AdminTitle>
      <CollectionEditor
        table="categories"
        noun="category"
        titleField="name"
        fields={[
          { kind: "text", name: "name", label: "Name of the filter", hint: "For example: Living rooms", required: true },
          { kind: "text", name: "singular", label: "Name under a photograph", hint: "For example: Living room" },
          { kind: "slug", name: "slug", from: "name", label: "Web address", hint: "Small letters, numbers and hyphens." },
        ]}
        rows={await adminRows("categories")}
      />
    </>
  );
}
